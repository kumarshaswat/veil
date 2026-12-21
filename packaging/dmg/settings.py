# dmgbuild settings: the window you see when opening the .dmg. Used by packaging/make_dmg.sh.
# Icon centres match packaging/make_dmg_background.py, which renders background.png.
import os.path

app = defines["app"]  # noqa: F821 (dmgbuild passes -D app=...)
here = os.path.dirname(os.path.abspath(defines["settings_dir"]))  # noqa: F821

format = "UDZO"
filesystem = "HFS+"
files = [app]
symlinks = {"Applications": "/Applications"}
background = os.path.join(here, "background.png")  # background@2x.png is picked up too
window_rect = ((200, 120), (680, 440))
default_view = "icon-view"
show_status_bar = show_tab_view = show_toolbar = show_pathbar = show_sidebar = False
icon_size = 144
text_size = 13
icon_locations = {os.path.basename(app): (170, 200), "Applications": (510, 200)}
