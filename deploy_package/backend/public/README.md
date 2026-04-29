# Public Assets Folder

This folder contains static files served by the backend.

## Structure

```
public/
└── uploads/          # User-uploaded files
    ├── products/     # Product images
    ├── shops/        # Shop logos
    └── receipts/     # Receipt templates
```

## Usage

Files in this folder are served at:
```
https://your-domain.com/api/uploads/filename.jpg
```

## Important Notes

- This folder must exist on production server
- Ensure proper permissions (755 for folders, 644 for files)
- Configure upload limits in server.js
- Keep .gitkeep files to track empty directories

## Security

- Only allow specific file types (jpg, png, pdf)
- Validate file sizes
- Sanitize filenames
- Use middleware for upload validation
