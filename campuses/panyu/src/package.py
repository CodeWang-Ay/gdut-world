"""Archive an offline campus and its editable sources. Leave research images local."""
import json
import re
import subprocess
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.parse import unquote
from zipfile import ZIP_DEFLATED, ZipFile

base = Path(__file__).resolve().parents[1]
name = next(base.glob("*.glb")).stem
files = [base / f for f in [".gitignore", "README.md", "package.json", "package-lock.json"]]
for pattern in ("*.html", "*.glb", "src/*", "references/*.md", "预览/*.jpg"):
    files.extend(f for f in base.glob(pattern) if f.is_file() and not f.name.startswith("."))
for f in files:
    if f.suffix == ".md":
        for link in re.findall(r"\]\(([^)]+)\)", f.read_text(encoding="utf8")):
            if not link.startswith(("http:", "https:", "#")):
                assert (f.parent / unquote(link)).resolve() in files, link
    if f.suffix == ".json":
        json.loads(f.read_text(encoding="utf8"))
assert len([f for f in files if f.parent == base and f.suffix == ".html"]) == 4
assert all((base / "预览" / f).is_file() for f in ["校园全景.jpg", "正门正视.jpg", "手机正门.jpg"])
# Keep the same two-level workspace layout so the shared imports resolve
# after unzipping, even on a machine with no other campus installed.
root = base.parents[1]
sources = subprocess.check_output(["node", root / "packages/atlas/sources.mjs"], cwd=base)
files.extend(root / f for f in json.loads(sources))
output = base / (name + "-完整项目.zip")
with NamedTemporaryFile(dir=base, suffix=".zip", delete=False) as tmp:
    stage = Path(tmp.name)
try:
    with ZipFile(stage, "w", compression=ZIP_DEFLATED) as z:
        for f in sorted(files):
            z.write(f, Path(base.name) / f.relative_to(root))
    with ZipFile(stage) as z:
        assert z.testzip() is None
        for f in files:
            assert z.read((Path(base.name) / f.relative_to(root)).as_posix()) == f.read_bytes()
    stage.chmod(0o644)
    stage.replace(output)
finally:
    stage.unlink(missing_ok=True)
print(f"{output.name}   {len(files)} files   {output.stat().st_size / 1048576:.1f} MiB")
