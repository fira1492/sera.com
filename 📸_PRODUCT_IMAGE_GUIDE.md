# 📸 Product Image Upload Guide

## How It Works

Product images are **OPTIONAL** but fully supported. Users can:
- Add products WITHOUT images (quick entry)
- Add products WITH images (better presentation)
- Update products to add/change images later

## Current System

### Backend Upload Endpoint
```
POST /api/shop/upload
Content-Type: multipart/form-data
Body: file (image file)
```

**Response:**
```json
{
  "success": true,
  "url": "https://sera-inventory.com/api/uploads/logo-1234567890-123456789.jpg"
}
```

### Upload Configuration
- **Location**: `deploy_package/backend/public/uploads/`
- **File Types**: Images only (jpg, png, gif, webp, etc.)
- **Max Size**: 5MB
- **Naming**: `logo-{timestamp}-{random}.{ext}`
- **Middleware**: `uploadMiddleware.js` (uses multer)

### Database Storage
- **Column**: `products.image_url` (VARCHAR, nullable)
- **Stores**: Full URL to uploaded image
- **Example**: `https://sera-inventory.com/api/uploads/logo-1234567890.jpg`

## How to Add Product Images

### Method 1: During Product Creation

1. **Upload Image First**:
```javascript
const formData = new FormData();
formData.append('file', imageFile);

const response = await api.post('/shop/upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});

const imageUrl = response.data.url;
```

2. **Create Product with Image URL**:
```javascript
await api.post('/products', {
  name: 'Product Name',
  category: 'Electronics',
  price: 1000,
  image_url: imageUrl,  // ← Add the uploaded image URL
  // ... other fields
});
```

### Method 2: Update Existing Product

1. **Upload New Image**:
```javascript
const formData = new FormData();
formData.append('file', newImageFile);

const response = await api.post('/shop/upload', formData);
const newImageUrl = response.data.url;
```

2. **Update Product**:
```javascript
await api.put(`/products/${productId}`, {
  image_url: newImageUrl,
  // ... other fields
});
```

### Method 3: Add Image Later

Products created without images can have images added anytime:

```javascript
// Product was created without image
await api.post('/products', {
  name: 'Quick Product',
  price: 500,
  // No image_url
});

// Later, add image
const imageUrl = await uploadImage(file);
await api.put(`/products/${productId}`, {
  image_url: imageUrl
});
```

## Frontend Implementation Example

### React Component with Image Upload

```javascript
import { useState } from 'react';
import api from '@/lib/api';

function ProductForm() {
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    image_url: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      // Show preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image_url: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  // Upload image
  const uploadImage = async () => {
    if (!imageFile) return null;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', imageFile);

      const response = await api.post('/shop/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      return response.data.url;
    } catch (error) {
      console.error('Image upload failed:', error);
      alert('Failed to upload image');
      return null;
    } finally {
      setUploading(false);
    }
  };

  // Submit product
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Upload image if selected
    let imageUrl = formData.image_url;
    if (imageFile) {
      imageUrl = await uploadImage();
      if (!imageUrl) return; // Upload failed
    }

    // Create product
    try {
      await api.post('/products', {
        ...formData,
        image_url: imageUrl || null // Optional
      });
      alert('Product added successfully!');
    } catch (error) {
      console.error('Failed to add product:', error);
      alert('Failed to add product');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Product Name"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        required
      />

      <input
        type="number"
        placeholder="Price"
        value={formData.price}
        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
        required
      />

      {/* Image Upload - OPTIONAL */}
      <div>
        <label>Product Image (Optional)</label>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />
        {formData.image_url && (
          <img src={formData.image_url} alt="Preview" style={{ width: 100 }} />
        )}
      </div>

      <button type="submit" disabled={uploading}>
        {uploading ? 'Uploading...' : 'Add Product'}
      </button>
    </form>
  );
}
```

## Display Product Images

### In Search Results

```javascript
{product.image_url ? (
  <img 
    src={product.image_url} 
    alt={product.name}
    className="w-full h-48 object-cover"
  />
) : (
  <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
    <span className="text-gray-400">No Image</span>
  </div>
)}
```

### With Fallback

```javascript
<img 
  src={product.image_url || '/placeholder.png'} 
  alt={product.name}
  onError={(e) => {
    e.target.src = '/placeholder.png';
  }}
/>
```

## Image Upload Flow

```
User selects image
       ↓
Frontend validates (size, type)
       ↓
Upload to /api/shop/upload
       ↓
Backend saves to /public/uploads/
       ↓
Returns URL
       ↓
Frontend stores URL in product data
       ↓
Submit product with image_url
       ↓
Product saved with image reference
```

## Important Notes

### 1. Images are Stored Locally
- Uploaded images are saved to `backend/public/uploads/`
- NOT stored in database (only URL is stored)
- Need to backup this folder separately

### 2. Production Deployment
When deploying to production:
- Create `~/backend/public/uploads/` folder on server
- Set proper permissions: `chmod 755 uploads`
- Images uploaded locally won't appear on production
- Users need to re-upload images on production

### 3. Image URLs
- Development: `http://localhost:5000/api/uploads/image.jpg`
- Production: `https://sera-inventory.com/api/uploads/image.jpg`

### 4. Optional vs Required
```javascript
// OPTIONAL (current system)
await api.post('/products', {
  name: 'Product',
  price: 100,
  // image_url is optional
});

// WITH IMAGE
await api.post('/products', {
  name: 'Product',
  price: 100,
  image_url: 'https://...'  // Optional but recommended
});
```

## Troubleshooting

### Image Upload Fails
**Possible causes:**
1. File too large (> 5MB)
2. Not an image file
3. Upload folder doesn't exist
4. Permission issues

**Solutions:**
```bash
# Create upload folder
mkdir -p ~/backend/public/uploads

# Set permissions
chmod 755 ~/backend/public/uploads

# Check folder exists
ls -la ~/backend/public/
```

### Image Not Displaying
**Possible causes:**
1. Wrong URL stored
2. Image file deleted
3. Permission issues
4. CORS issues

**Solutions:**
- Check image URL in database
- Verify file exists on server
- Check browser console for errors
- Ensure static file serving is enabled

### Image URL Format
```javascript
// ✅ CORRECT
"https://sera-inventory.com/api/uploads/logo-123.jpg"

// ❌ WRONG
"/uploads/logo-123.jpg"  // Missing domain
"C:/backend/public/uploads/logo-123.jpg"  // Local path
```

## Best Practices

### 1. Image Optimization
Before uploading, optimize images:
- Resize to reasonable dimensions (800x800px max)
- Compress to reduce file size
- Use appropriate format (JPEG for photos, PNG for graphics)

### 2. Validation
```javascript
const validateImage = (file) => {
  // Check file type
  if (!file.type.startsWith('image/')) {
    alert('Please select an image file');
    return false;
  }

  // Check file size (5MB)
  if (file.size > 5 * 1024 * 1024) {
    alert('Image must be less than 5MB');
    return false;
  }

  return true;
};
```

### 3. User Feedback
```javascript
// Show upload progress
const [uploadProgress, setUploadProgress] = useState(0);

await api.post('/shop/upload', formData, {
  onUploadProgress: (progressEvent) => {
    const percent = Math.round(
      (progressEvent.loaded * 100) / progressEvent.total
    );
    setUploadProgress(percent);
  }
});
```

### 4. Error Handling
```javascript
try {
  const imageUrl = await uploadImage(file);
  // Use imageUrl
} catch (error) {
  if (error.response?.status === 413) {
    alert('Image too large. Maximum size is 5MB');
  } else if (error.response?.status === 400) {
    alert('Invalid image file');
  } else {
    alert('Upload failed. Please try again');
  }
}
```

## Alternative: Cloud Storage

For production, consider using cloud storage:

### Option 1: Cloudinary
```javascript
// Upload to Cloudinary instead of local server
const uploadToCloudinary = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', 'your_preset');

  const response = await fetch(
    'https://api.cloudinary.com/v1_1/your_cloud/image/upload',
    { method: 'POST', body: formData }
  );

  const data = await response.json();
  return data.secure_url;
};
```

### Option 2: AWS S3
```javascript
// Upload to S3
const uploadToS3 = async (file) => {
  // Use AWS SDK
  const s3 = new AWS.S3();
  const params = {
    Bucket: 'your-bucket',
    Key: `products/${Date.now()}-${file.name}`,
    Body: file,
    ContentType: file.type
  };

  const result = await s3.upload(params).promise();
  return result.Location;
};
```

## Summary

✅ Product images are **OPTIONAL**  
✅ Upload endpoint exists: `/api/shop/upload`  
✅ Supports all image formats  
✅ 5MB size limit  
✅ Images stored in `public/uploads/`  
✅ URL stored in database  
✅ Can add/update images anytime  

Users can add products quickly without images, then add images later when they have time!
