# Image Upload Troubleshooting Guide

## Quick Diagnostics

### Issue: Click/Browse Button Not Responding

**Symptoms**:
- Clicking the dropzone doesn't open file dialog
- No response when clicking

**Check List**:
1. ✅ Is `fileInputRef` defined? `const fileInputRef = useRef<HTMLInputElement>(null);`
2. ✅ Is `ref` attached to input? `<input ref={fileInputRef} />`
3. ✅ Is `triggerFileInput()` called? `onClick={triggerFileInput}`
4. ✅ Is input hidden correctly? `className="hidden"` (not `display: none`)
5. ✅ Is `useRef` imported? `import { useRef } from "react";`

**Solution**:
```typescript
// ✅ Correct
const fileInputRef = useRef<HTMLInputElement>(null);

const triggerFileInput = () => {
  fileInputRef.current?.click();
};

return (
  <div onClick={triggerFileInput}>
    <input ref={fileInputRef} type="file" className="hidden" />
  </div>
);
```

---

## Issue: Drag-and-Drop Not Working

**Symptoms**:
- Dropzone doesn't respond to dragging files
- Files open in browser instead of uploading
- No visual feedback on hover

**Check List**:
1. ✅ Are drag handlers defined? `onDragOver`, `onDragLeave`, `onDrop`
2. ✅ Is `preventDefault()` called? `e.preventDefault();`
3. ✅ Is `stopPropagation()` called? `e.stopPropagation();`
4. ✅ Is `isDragOver` state updating? Check console logs

**Solution**:
```typescript
// ✅ Correct
const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
  e.preventDefault();      // ← REQUIRED
  e.stopPropagation();     // ← REQUIRED
  setIsDragOver(true);
};

const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
  e.preventDefault();
  e.stopPropagation();
  setIsDragOver(false);
};

const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
  e.preventDefault();      // ← REQUIRED
  e.stopPropagation();     // ← REQUIRED
  setIsDragOver(false);
  processFiles(e.dataTransfer?.files);
};

<div onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
```

---

## Issue: Files Not Being Processed

**Symptoms**:
- Files selected but no preview appears
- Console errors about file processing
- Images array not updating

**Check List**:
1. ✅ Is `handleFileSelection()` defined and called?
2. ✅ Is `FileReader` API working? Check browser support
3. ✅ Are file sizes reasonable? (<5MB each)
4. ✅ Is state being updated? `setForm(prevForm => ({...prevForm, images: [...prevForm.images, base64]}))`

**Solution**:
```typescript
// ✅ Correct
const handleFileSelection = async (files: FileList | null) => {
  if (!files) return;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];

    // Validate
    if (!file.type.startsWith("image/")) {
      alert("Please select only images");
      continue;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("File too large (max 5MB)");
      continue;
    }

    // Convert to base64
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setForm((prevForm) => ({
        ...prevForm,
        images: [...prevForm.images, base64], // ← Update state
      }));
    };
    reader.readAsDataURL(file);
  }
};
```

---

## Issue: Thumbnails Not Showing

**Symptoms**:
- Preview grid appears but images are broken/missing
- Console errors about image src
- Blank preview boxes

**Check List**:
1. ✅ Are images stored as base64? Check: `form.images[0]` in console
2. ✅ Is base64 string valid? Should start with `data:image/...;base64,...`
3. ✅ Are images rendering? Check `<img src={image} />`
4. ✅ Is key prop unique? `key={index}` (okay for static lists)

**Solution**:
```typescript
// ✅ Correct
{form.images.map((image, index) => (
  <div key={index}>
    <img 
      src={image}  // ← Should be base64 string like "data:image/png;base64,..."
      alt={`Preview ${index + 1}`}
    />
  </div>
))}

// Debug:
console.log("Images:", form.images);
console.log("First image:", form.images[0]?.substring(0, 50));
```

---

## Issue: Remove Button Not Working

**Symptoms**:
- Click remove button but nothing happens
- Image still shows after clicking X

**Check List**:
1. ✅ Is `removeImage()` function defined?
2. ✅ Is `onClick` handler on button? (not on container)
3. ✅ Is `stopPropagation()` called? (prevent triggering dropzone click)
4. ✅ Is state updating? Check: `setForm(prevForm => ({...prevForm, images: prevForm.images.filter((_, i) => i !== index)}))`

**Solution**:
```typescript
// ✅ Correct
const removeImage = (index: number) => {
  setForm((prevForm) => ({
    ...prevForm,
    images: prevForm.images.filter((_, i) => i !== index),
  }));
};

<button
  type="button"
  onClick={(e) => {
    e.stopPropagation(); // ← REQUIRED (prevent dropzone click)
    removeImage(index);
  }}
>
  Remove
</button>
```

---

## Issue: Same File Can't Be Selected Twice

**Symptoms**:
- Select image file
- Try to select same file again
- onChange doesn't fire

**Check List**:
1. ✅ Is input value being reset? `e.target.value = ""`
2. ✅ Is reset happening after file processing?

**Solution**:
```typescript
// ✅ Correct
const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  handleFileSelection(e.target.files);
  e.target.value = "";  // ← REQUIRED (reset for next selection)
};
```

---

## Issue: Visual Feedback Not Working

**Symptoms**:
- Dropzone doesn't highlight when dragging
- Colors don't change on hover
- No scale animation

**Check List**:
1. ✅ Is `isDragOver` state managed? `const [isDragOver, setIsDragOver] = useState(false);`
2. ✅ Is state used in className? `${isDragOver ? "border-red-500" : "border-gray-300"}`
3. ✅ Are Tailwind classes applied? Check: element inspect → computed styles

**Solution**:
```typescript
// ✅ Correct
const [isDragOver, setIsDragOver] = useState(false);

<div
  className={`${isDragOver ? "border-red-500 bg-red-50 scale-[1.02]" : "border-gray-300"}`}
>
```

---

## Issue: File Validation Not Working

**Symptoms**:
- Non-image files are accepted
- Files >5MB are accepted
- No validation error messages

**Check List**:
1. ✅ Is type check correct? `file.type.startsWith("image/")`
2. ✅ Is size check correct? `file.size > 5 * 1024 * 1024`
3. ✅ Are errors shown to user? `alert(message)`

**Solution**:
```typescript
// ✅ Correct
// File type validation
if (!file.type.startsWith("image/")) {
  alert("Please select only image files");
  continue;
}

// File size validation
if (file.size > 5 * 1024 * 1024) { // 5MB
  alert("File size must be less than 5MB");
  continue;
}
```

---

## Issue: Form Not Submitting with Images

**Symptoms**:
- Images uploaded but form submission fails
- Property created but without images

**Check List**:
1. ✅ Are images in form state? `form.images.length > 0`
2. ✅ Is validation checking images? `if (form.images.length === 0) alert(...)`
3. ✅ Are images passed to UserProperty? `images: form.images`
4. ✅ Is primary image set? `img: form.images[0]`

**Solution**:
```typescript
// ✅ Correct
const publish = () => {
  // Validate images exist
  if (form.images.length === 0) {
    alert("Please upload at least one image");
    return;
  }

  const newProperty: UserProperty = {
    // ... other fields
    images: form.images,  // ← All images
    img: form.images[0],  // ← Primary image
  };

  addUserProperty(newProperty);
};
```

---

## Issue: Images Not Persisting

**Symptoms**:
- Images upload successfully
- But images disappear on page refresh
- Property shows without images

**Note**: Base64 images are stored in component state and localStorage via form submission. If not saving properly:

**Check List**:
1. ✅ Are images being stored in form state?
2. ✅ Is form data passed to UserProperty?
3. ✅ Is UserProperty saved to useAppStore?
4. ✅ Is useAppStore persisted to localStorage?

**Solution**:
```typescript
// Make sure UserProperty is created with all images
const newProperty: UserProperty = {
  // ... 
  images: form.images, // Should be array of base64 strings
  createdAt: new Date().toISOString(),
};

// And saved to store
addUserProperty(newProperty);
```

---

## Issue: RTL (Arabic) Layout Issues

**Symptoms**:
- Dropzone broken in Arabic
- Text direction incorrect
- Remove button in wrong position

**Check List**:
1. ✅ Is HTML dir attribute set? `<html dir={lang === "ar" ? "rtl" : "ltr"}>`
2. ✅ Are CSS logical properties used? `margin-inline-start` instead of `margin-left`
3. ✅ Is Tailwind configured for RTL? Check tailwind.config.js

**Solution**:
```typescript
// ✅ Use CSS logical properties
<div className="gap-3 me-2">  {/* me = margin-inline-end */}

// Or explicitly in classNames
className={isDragOver ? "border-[#ba0036]" : "border-zinc-300"}

// Not:
className={isDragOver ? "border-r-4" : "border-gray-300"} // ❌ LTR only
```

---

## Issue: Mobile/Touch Not Working

**Symptoms**:
- Works on desktop but not mobile
- Can't drag-drop on touch devices
- Works in Chrome DevTools mobile mode but not real phone

**Note**: Drag-drop works differently on mobile devices (complex touch API)

**Solution** (for mobile support):
```typescript
// Add touch event handlers for better mobile support
const handleTouchStart = (e: React.TouchEvent) => {
  setIsDragOver(true);
};

const handleTouchEnd = (e: React.TouchEvent) => {
  setIsDragOver(false);
  // Process files if possible
};

<div
  onTouchStart={handleTouchStart}
  onTouchEnd={handleTouchEnd}
  // ... other handlers
>
```

---

## Browser Console Debugging

### Check File Processing
```javascript
// In browser console
// 1. Check if files are being selected
const fileInput = document.querySelector('input[type="file"]');
console.log("File input:", fileInput);

// 2. Check form state
// (If using React DevTools)
// Component → Props → form → images

// 3. Check base64 string
console.log(form.images[0]?.substring(0, 50));
// Should show: "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
```

### Check Drag-Drop Events
```javascript
// Add logging to handlers
const handleDragOver = (e) => {
  console.log("Drag over", e);
  // ...
};
```

---

## Quick Reference Checklist

- [ ] `useRef` imported and initialized
- [ ] File input has `ref={fileInputRef}`
- [ ] File input hidden with `className="hidden"`
- [ ] `triggerFileInput()` calls `fileInputRef.current?.click()`
- [ ] Drag handlers call `preventDefault()` and `stopPropagation()`
- [ ] `isDragOver` state updates and reflects in className
- [ ] File validation checks type and size
- [ ] FileReader converts to base64
- [ ] State updated with new images
- [ ] Thumbnails render from `form.images`
- [ ] Remove button calls `removeImage()`
- [ ] Remove handler updates state correctly
- [ ] Form validation checks `form.images.length > 0`
- [ ] Form submission includes `images: form.images`
- [ ] Images stored in UserProperty

---

## Still Having Issues?

### Step-by-Step Debug

1. **Check console for errors**: F12 → Console
2. **Check Network tab**: F12 → Network (no network calls needed)
3. **Check React DevTools**: See component state
4. **Check file input element**: Inspect element, verify attributes
5. **Log everything**: Add `console.log()` to handlers
6. **Minimal reproduction**: Create simplest possible version
7. **Compare with working example**: Check `/components/ImageUploadDropzone.tsx`

### Get Help

- Check `/docs/IMAGE_UPLOAD_GUIDE.md` for detailed docs
- Review `/app/add/page.tsx` step 3 for implementation
- Review `/components/ImageUploadDropzone.tsx` for reusable component
- Search browser DevTools for specific error messages
- Use "Stop on Exception" in DevTools debugger

---

**Last Updated**: 2026-04-05
**Version**: 1.0.0
