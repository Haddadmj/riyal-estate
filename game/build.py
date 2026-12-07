import os; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"  # repo root
import sys, glob, json
out = sys.argv[sys.argv.index("--out")+1] if "--out" in sys.argv else R + "game/index.html"
shell = open(R + "game/shell.html").read()
js = "\n".join(open(f).read() for f in sorted(glob.glob(R + "game/src/*.js")))
js = js.replace("/*DATA*/", open(R + "game/data.json").read())
open(out, "w").write(shell.replace("/*JS*/", js))
print("built", out)
