#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![open_external_link])
        .run(tauri::generate_context!())
        .expect("failed to run ORBIT desktop");
}

#[tauri::command]
fn open_external_link(target: String) -> Result<(), String> {
    let url = match target.as_str() {
        "downloads" => "https://github.com/tomat0-67/ORBIT/releases",
        "updates" => "https://github.com/tomat0-67/ORBIT/blob/main/docs/PLATFORM-LINUX-ARCH.md",
        _ => return Err("Destination externe non autorisée.".to_string()),
    };

    #[cfg(target_os = "linux")]
    let result = std::process::Command::new("xdg-open").arg(url).spawn();
    #[cfg(target_os = "macos")]
    let result = std::process::Command::new("open").arg(url).spawn();
    #[cfg(target_os = "windows")]
    let result = std::process::Command::new("rundll32")
        .args(["url.dll,FileProtocolHandler", url])
        .spawn();
    #[cfg(not(any(target_os = "linux", target_os = "macos", target_os = "windows")))]
    let result: Result<std::process::Child, std::io::Error> = Err(std::io::Error::other(
        "Ouverture de liens non prise en charge sur cette plateforme.",
    ));

    result
        .map(|_| ())
        .map_err(|error| format!("Impossible d’ouvrir le navigateur du système : {error}"))
}
