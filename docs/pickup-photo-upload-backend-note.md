# Pickup photo upload: server deployment note

The website now submits the booking as `multipart/form-data`, repeating the `images` field once per photo. This matches `server/inventory/views.py` (`CreateOrderAPIView` uses `request.FILES.getlist("images")`) and the `OrderNo.images` JSON field, which stores uploaded image URLs.

The inspected server currently accepts and stores the files, but it does not enforce a minimum or maximum count. Its `validate_images(uploaded_file)` call in this order flow is commented out. Add the following validation immediately after reading the files and before uploading any of them:

```python
uploaded_files = request.FILES.getlist("images")
if not 1 <= len(uploaded_files) <= 5:
    return Response(
        {"error": "Upload between 1 and 5 pickup photos."},
        status=status.HTTP_400_BAD_REQUEST,
    )

for uploaded_file in uploaded_files:
    try:
        validate_images(uploaded_file)
    except ValueError as image_error:
        return Response(
            {"error": str(image_error)},
            status=status.HTTP_400_BAD_REQUEST,
        )
```

The website enforces the same 1–5 rule before submission. The server-side check is needed to enforce it for non-browser clients as well. The server folder was inspected read-only in this session, so this note is the deployable server change; no server source files were modified here.
