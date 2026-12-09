"""Runs tools/mkgif.py with the same arguments, one film at a time across everyone working in this folder.

    python tools/filmq.py OUT.gif "fight=...&..." [scale] [cols]

Two headless Chromes at once come back empty (mkgif.py), so when more than one helper films, each waits its turn here:
a lock folder (tools/.filmlock) is made before filming and removed after. A lock older than 4 minutes is taken as left
behind by a crash and cleared.
"""
import os, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
LOCK = os.path.join(HERE, '.filmlock')

def main():
    t0 = time.time()
    while True:
        try:
            os.mkdir(LOCK)
            break
        except FileExistsError:
            try:
                if time.time() - os.path.getmtime(LOCK) > 240:
                    os.rmdir(LOCK)
                    continue
            except OSError:
                pass
            if time.time() - t0 > 900:
                sys.exit('filmq: waited 15 minutes for the lock')
            time.sleep(1.5)
    try:
        r = subprocess.run([sys.executable, os.path.join(HERE, 'mkgif.py')] + sys.argv[1:])
        sys.exit(r.returncode)
    finally:
        try:
            os.rmdir(LOCK)
        except OSError:
            pass

if __name__ == '__main__':
    main()
