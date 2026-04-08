import glob, re

for fname in glob.glob('*.html'):
    if fname in ('login.html', 'register.html'): continue
    with open(fname, 'r') as f:
        content = f.read()

    # Find and delete the auth script tags wherever they are
    pattern = re.compile(r'<script\s+src=["\']auth\.js["\']></script>\s*<script>ensureAuth\(\);</script>', re.IGNORECASE)
    if pattern.search(content):
        content = pattern.sub('', content)
        
        # Inject right before </head>
        head_pattern = re.compile(r'</head>', re.IGNORECASE)
        injected = '  <script src="auth.js"></script>\n  <script>ensureAuth();</script>\n</head>'
        content = head_pattern.sub(injected, content)
        
        with open(fname, 'w') as f:
            f.write(content)
        print("Patched:", fname)
