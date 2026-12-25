"""Keeps the temp folder clean: tools/tidy.js for the Python tools (what it does and why is written there).

    import tidy
    subprocess.run([CHROME, "--headless=new", *tidy.FLAGS, ...

tempfile then makes everything in a folder of this tool's own, which goes when the tool ends.
"""
import atexit, ctypes, os, re, shutil, tempfile, time

KEEP = os.environ.get("HYUU_TEMP") or tempfile.gettempdir()          # the real temp folder
ALL = os.path.join(KEEP, "hyuugame-tools")
MINE = os.path.join(ALL, f"{os.getpid()}-{int(time.time() * 1000):x}")
FLAGS = ["--disable-component-update", "--disable-features=OptimizationHints"]


def runs(pid):          # (never os.kill(pid, 0) here: on Windows that is a Ctrl+C)
    k = ctypes.WinDLL("kernel32", use_last_error=True)
    k.OpenProcess.restype = ctypes.c_void_p
    h = k.OpenProcess(0x1000, False, pid)
    if not h:
        return ctypes.get_last_error() == 5          # not allowed to look at it: it is there
    code = ctypes.c_ulong()
    k.GetExitCodeProcess(ctypes.c_void_p(h), ctypes.byref(code))
    k.CloseHandle(ctypes.c_void_p(h))
    return code.value == 259


def remove(folder, tries):
    for i in range(tries + 1):
        shutil.rmtree(folder, ignore_errors=True)
        if not os.path.exists(folder):
            return
        if i < tries:
            time.sleep(0.25)


os.makedirs(MINE, exist_ok=True)
for d in os.listdir(ALL):
    if re.match(r"\d+-", d) and not runs(int(d.split("-")[0])):
        remove(os.path.join(ALL, d), 0)
    elif d.startswith("warm-"):          # (see tidy.js)
        try:
            if time.time() - os.path.getmtime(os.path.join(ALL, d)) > 3600:
                os.rename(os.path.join(ALL, d), os.path.join(MINE, d))
        except OSError:
            pass
os.environ["HYUU_TEMP"] = KEEP
os.environ["TEMP"] = os.environ["TMP"] = tempfile.tempdir = MINE
atexit.register(remove, MINE, 20)
