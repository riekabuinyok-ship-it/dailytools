import urllib.request

checks = {
    "/random-wheels/wheel-of-names": [
        "Wheel of Names", "Spin wheel", "Entries", "Active slices", "Recent winners",
        "Remove winner automatically after spin", "Selected winner", "RUNS LOCALLY",
        "How to use", "Related tools", "material-symbols-outlined",
    ],
    "/unit-converters/length-converter": [
        "Length Converter", "RUNS LOCALLY", "How to use", "Frequently asked questions", "Related tools",
    ],
    "/": ["Interactive Workbench", "Popular tools", "All tools"],
}

fail = 0
for path, needles in checks.items():
    try:
        html = urllib.request.urlopen("http://localhost:3000" + path, timeout=25).read().decode("utf-8", "ignore")
    except Exception as e:
        print("ERROR", path, e)
        fail += 1
        continue
    missing = [n for n in needles if n not in html]
    print(("OK   " if not missing else "FAIL ") + path + ((" missing: " + ", ".join(missing)) if missing else ""))
    fail += len(missing)
print("failures:", fail)
