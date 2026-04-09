import os
import glob
import re

directory = r"c:\Users\AsusROG\Desktop\rentify-project-\merged-frontend"

def refactor_rtl_classes(html_content):
    # Regex for fixing logical properties within class="..." attributes.
    # It attempts to replace tailwind left/right properties with start/end.
    
    # We will define a function that processes only the content inside class="..."
    
    def replace_classes(match):
        classes = match.group(1)
        
        # Split classes, replace, and join back
        new_classes = []
        for c in classes.split():
            # Margins
            c = re.sub(r'^ml-(.*)$', r'ms-\1', c)
            c = re.sub(r'^mr-(.*)$', r'me-\1', c)
            c = re.sub(r'^-ml-(.*)$', r'-ms-\1', c)
            c = re.sub(r'^-mr-(.*)$', r'-me-\1', c)
            
            # Paddings
            c = re.sub(r'^pl-(.*)$', r'ps-\1', c)
            c = re.sub(r'^pr-(.*)$', r'pe-\1', c)
            
            # Text alignment
            c = re.sub(r'^text-left$', r'text-start', c)
            c = re.sub(r'^text-right$', r'text-end', c)
            
            # Absolute positioning
            c = re.sub(r'^left-(.*)$', r'start-\1', c)
            c = re.sub(r'^right-(.*)$', r'end-\1', c)
            c = re.sub(r'^-left-(.*)$', r'-start-\1', c)
            c = re.sub(r'^-right-(.*)$', r'-end-\1', c)
            
            # Borders
            c = re.sub(r'^border-l$', r'border-s', c)
            c = re.sub(r'^border-r$', r'border-e', c)
            c = re.sub(r'^border-l-(.*)$', r'border-s-\1', c)
            c = re.sub(r'^border-r-(.*)$', r'border-e-\1', c)
            
            # Rounded corners
            # tailwind v3: rounded-l = rounded-s, rounded-r = rounded-e
            # top-left = start-start (ss), top-right = start-end (se), etc.
            c = re.sub(r'^rounded-l$', r'rounded-s', c)
            c = re.sub(r'^rounded-r$', r'rounded-e', c)
            c = re.sub(r'^rounded-l-(.*)$', r'rounded-s-\1', c)
            c = re.sub(r'^rounded-r-(.*)$', r'rounded-e-\1', c)
            
            c = re.sub(r'^rounded-tl$', r'rounded-ss', c)
            c = re.sub(r'^rounded-tr$', r'rounded-se', c)
            c = re.sub(r'^rounded-bl$', r'rounded-es', c)
            c = re.sub(r'^rounded-br$', r'rounded-ee', c)
            
            c = re.sub(r'^rounded-tl-(.*)$', r'rounded-ss-\1', c)
            c = re.sub(r'^rounded-tr-(.*)$', r'rounded-se-\1', c)
            c = re.sub(r'^rounded-bl-(.*)$', r'rounded-es-\1', c)
            c = re.sub(r'^rounded-br-(.*)$', r'rounded-ee-\1', c)
            
            new_classes.append(c)
            
        return 'class="' + ' '.join(new_classes) + '"'

    # Apply replacement strictly inside class="..." attributes
    html_content = re.sub(r'class="([^"]+)"', replace_classes, html_content)
    
    # Fonts Replacement: Ensure English first, then Arabic fallback (Plus Jakarta -> Cairo, Inter -> Tajawal)
    # Fonts Replacement: Ensure English first, then Arabic fallback
    html_content = re.sub(
        r'family=Plus\+Jakarta\+Sans:wght@400;500;600;700;800(&|&amp;)family=Inter:wght@400;500;600',
        r'family=Plus+Jakarta+Sans:wght@400;500;600;700;800\1family=Inter:wght@400;500;600\1family=Cairo:wght@400;500;600;700;800\1family=Tajawal:wght@400;500;700',
        html_content
    )
    
    # Tailwind config update
    html_content = re.sub(
        r'("headline":\s*\[)[\'"]Plus Jakarta Sans[\'"](\s*\])', 
        r'\1"Plus Jakarta Sans", "Cairo", "sans-serif"\2', 
        html_content
    )
    html_content = re.sub(
        r'("body":\s*\[)[\'"]Inter[\'"](\s*\])', 
        r'\1"Inter", "Tajawal", "sans-serif"\2', 
        html_content
    )
    html_content = re.sub(
        r'("label":\s*\[)[\'"]Inter[\'"](\s*\])', 
        r'\1"Inter", "Tajawal", "sans-serif"\2', 
        html_content
    )

    # Make sure text-xl etc inside icons that need flip like arrow_back get rtl:rotate-180 or rtl:-scale-x-100
    # Search for <span class="material-symbols-outlined ...">arrow_back</span>
    # and add rtl:-scale-x-100 to the class.
    def flip_icon(match):
        classes = match.group(1)
        icon_name = match.group(2)
        if 'rtl:-scale-x-100' not in classes:
            classes += ' rtl:-scale-x-100 inline-block'
        return f'<span class="{classes}">{icon_name}</span>'
        
    html_content = re.sub(r'<span class="([^"]*material-symbols-outlined[^"]*)">(arrow_back|arrow_forward|backspace|logout|login)</span>', flip_icon, html_content)

    return html_content

print("Starting Refactor...")
for filepath in glob.glob(os.path.join(directory, "*.html")):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    new_content = refactor_rtl_classes(content)
    
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(new_content)
    print(f"Refactored: {os.path.basename(filepath)}")

print("RTL Architecture applied successfully!")
