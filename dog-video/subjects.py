"""Per-animal settings shared by make_dog_video_v2.py and make_thumbnail.py.
Pick one with --subject dog|cat on the command line (default: dog)."""
import importlib, sys

SUBJECTS = {
    "dog": dict(art="dog_art", file="puppy.xlsx", tab="Puppy", meet="Meet the puppy!",
                title="PIXEL PUPPY", sound="woof", sel=(16, 26),      # active cell on the tongue
                outro=lambda m, s, blink: m.draw(blink, not (2.0 <= s < 2.6)),
                video="puppy_excel_vertical.mp4", prefix="", out_dir="."),
    "cat": dict(art="cat_art", file="kitty.xlsx", tab="Kitty", meet="Meet the kitty!",
                title="PIXEL KITTY", sound="meow", sel=(15, 21),      # active cell on the nose
                outro=lambda m, s, blink: m.draw(blink, 2.0 <= s < 2.6),
                video="kitty_excel_vertical.mp4", prefix="kitty_", out_dir="../cat-video"),
}

def pick(argv=None):
    argv = sys.argv if argv is None else argv
    name = "dog"
    if "--subject" in argv:
        i = argv.index("--subject"); name = argv[i + 1]; del argv[i:i + 2]
    s = dict(SUBJECTS[name]); s["name"] = name; s["mod"] = importlib.import_module(s["art"])
    return s
