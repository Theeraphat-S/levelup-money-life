use std::sync::{
    atomic::{AtomicBool, Ordering},
    Mutex,
};

use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager, WindowEvent, Wry,
};

/// Whether closing the main window hides it to the tray instead of quitting.
/// The frontend sets it from the user's preference on start-up and whenever it changes.
struct CloseToTray(AtomicBool);

#[tauri::command]
fn set_close_to_tray(state: tauri::State<CloseToTray>, enabled: bool) {
    state.0.store(enabled, Ordering::Relaxed);
}

/// Tray menu items, kept so the frontend can relabel them when the UI language changes.
struct TrayItems(Mutex<Option<(MenuItem<Wry>, MenuItem<Wry>)>>);

#[tauri::command]
fn set_tray_labels(state: tauri::State<TrayItems>, open: String, quit: String) -> Result<(), String> {
    let guard = state.0.lock().map_err(|e| e.to_string())?;
    if let Some((open_item, quit_item)) = guard.as_ref() {
        open_item.set_text(open).map_err(|e| e.to_string())?;
        quit_item.set_text(quit).map_err(|e| e.to_string())?;
    }
    Ok(())
}

fn show_main_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // Must be first: a second launch (e.g. autostart plus a desktop click) would let two
        // processes overwrite each other's snapshot saves, so focus the running window instead.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| show_main_window(app)))
        .plugin(tauri_plugin_sql::Builder::default().build())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            None,
        ))
        .manage(CloseToTray(AtomicBool::new(true)))
        .manage(TrayItems(Mutex::new(None)))
        .invoke_handler(tauri::generate_handler![set_close_to_tray, set_tray_labels])
        .setup(|app| {
            let open = MenuItem::with_id(app, "open", "Open LevelUp Money Life", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&open, &quit])?;
            if let Ok(mut items) = app.state::<TrayItems>().0.lock() {
                *items = Some((open.clone(), quit.clone()));
            }

            let mut tray = TrayIconBuilder::with_id("main-tray")
                .tooltip("LevelUp Money Life")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "open" => show_main_window(app),
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        show_main_window(tray.app_handle());
                    }
                });
            if let Some(icon) = app.default_window_icon() {
                tray = tray.icon(icon.clone());
            }
            tray.build(app)?;
            Ok(())
        })
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                let hide = window.label() == "main"
                    && window.state::<CloseToTray>().0.load(Ordering::Relaxed);
                if hide {
                    api.prevent_close();
                    let _ = window.hide();
                }
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
