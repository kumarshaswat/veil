; Inno Setup script for the Windows installer.
;   iscc /DAppVersion=0.3.0 packaging\windows\veil.iss
; Packs dist\Veil (from PyInstaller) into dist\Veil-<version>-windows-x64-setup.exe.
#ifndef AppVersion
  #define AppVersion "0.0.0"
#endif

[Setup]
AppId={{6E3C1A52-5B0D-4C47-9C8E-7A1F3D9B2E40}
AppName=Veil
AppVersion={#AppVersion}
AppPublisher=Veil contributors
AppPublisherURL=https://github.com/kumarshaswat/veil
AppSupportURL=https://github.com/kumarshaswat/veil/issues
DefaultDirName={localappdata}\Programs\Veil
DefaultGroupName=Veil
DisableProgramGroupPage=yes
; per-user install: no admin prompt
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
OutputDir=..\..\dist
OutputBaseFilename=Veil-{#AppVersion}-windows-x64-setup
SetupIconFile=..\..\app\assets\Veil.ico
UninstallDisplayIcon={app}\Veil.exe
LicenseFile=..\..\LICENSE
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
CloseApplications=yes

[Tasks]
Name: "startup"; Description: "Start Veil when I sign in"; GroupDescription: "Options:"

[Files]
Source: "..\..\dist\Veil\*"; DestDir: "{app}"; Flags: recursesubdirs createallsubdirs ignoreversion

[Icons]
Name: "{group}\Veil"; Filename: "{app}\Veil.exe"
Name: "{group}\Uninstall Veil"; Filename: "{uninstallexe}"

[Registry]
Root: HKCU; Subkey: "Software\Microsoft\Windows\CurrentVersion\Run"; ValueType: string; ValueName: "Veil"; \
  ValueData: """{app}\Veil.exe"""; Flags: uninsdeletevalue; Tasks: startup

[Run]
Filename: "{app}\Veil.exe"; Description: "Start Veil now"; Flags: nowait postinstall skipifsilent
