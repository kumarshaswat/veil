# PyInstaller build for the Veil desktop app (macOS .app, Windows folder for the installer).
#
#   packaging/vendor_tesseract.sh            (macOS)   or   packaging\windows\vendor_tesseract.ps1   (Windows)
#   pyinstaller --noconfirm packaging/veil.spec
#
# Output: dist/Veil.app (macOS) or dist/Veil/ (Windows).
import sys
from pathlib import Path

from PyInstaller.utils.hooks import collect_all

ROOT = Path(SPECPATH).parent
APP = ROOT / "app"
TESS = ROOT / "packaging" / "vendor" / "tesseract"
if not (TESS / "tessdata" / "eng.traineddata").exists():
    raise SystemExit("Bundled Tesseract missing: run packaging/vendor_tesseract.sh (or the .ps1 on Windows) first.")

sys.path.insert(0, str(APP))
from version import __version__  # noqa: E402

datas = [(str(APP / "assets"), "assets"), (str(TESS), "tesseract")]
binaries, hiddenimports = [], []
# spaCy finds its models and plugins through package metadata and entry points, so take whole packages.
for pkg in ("spacy", "thinc", "en_core_web_sm", "en_core_web_md", "spacy_legacy", "spacy_loggers"):
    d, b, h = collect_all(pkg)
    datas, binaries, hiddenimports = datas + d, binaries + b, hiddenimports + h

a = Analysis(
    [str(APP / "app.py")],
    pathex=[str(APP)],
    datas=datas,
    binaries=binaries,
    hiddenimports=hiddenimports,
    excludes=[
        "tkinter", "matplotlib", "IPython", "easyocr", "torch", "pytest",
        "PySide6.QtWebEngineCore", "PySide6.QtWebEngineWidgets", "PySide6.QtQml", "PySide6.QtQuick",
        "PySide6.Qt3DCore", "PySide6.QtMultimedia", "PySide6.QtPdf", "PySide6.QtCharts", "PySide6.QtDataVisualization",
    ],
)
pyz = PYZ(a.pure)
exe = EXE(
    pyz, a.scripts, [],
    exclude_binaries=True,
    name="Veil",
    console=False,
    icon=str(APP / "assets" / ("Veil.icns" if sys.platform == "darwin" else "Veil.ico")),
)
coll = COLLECT(exe, a.binaries, a.datas, name="Veil")

if sys.platform == "darwin":
    app = BUNDLE(
        coll,
        name="Veil.app",
        icon=str(APP / "assets" / "Veil.icns"),
        bundle_identifier="io.github.kumarshaswat.veil",
        version=__version__,
        info_plist={
            "CFBundleDisplayName": "Veil",
            "CFBundleShortVersionString": __version__,
            "CFBundleVersion": __version__,
            "LSUIElement": True,  # menu bar app: no Dock icon
            "LSMinimumSystemVersion": "14.0",
            "NSHighResolutionCapable": True,
            "NSHumanReadableCopyright": "MIT License. github.com/kumarshaswat/veil",
        },
    )
