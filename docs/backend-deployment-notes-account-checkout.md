# Backend deployment notes: website account and pickup checkout

No files in the server folder were changed from this website workspace. The server folder is outside the writable project root.

## Fix the browser OTP `Failed to fetch`

The inspected Django settings allow `x-auth-app` already, but do not include the local Vite origin (`http://localhost:5173`) or the production `www` origin. Add the exact origins to both `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` in the server settings, then restart/redeploy the API:

```python
CORS_ALLOWED_ORIGINS = [
    # keep the existing origins
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://www.scrapiz.in",
]

CSRF_TRUSTED_ORIGINS = [
    # keep the existing origins
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://www.scrapiz.in",
]
```

Keep `corsheaders.middleware.CorsMiddleware` before `CommonMiddleware`. Keep `x-auth-app`, `authorization`, and `content-type` in `CORS_ALLOW_HEADERS`; they are already present in the inspected server config. The browser request should then get a CORS preflight response and reach `/api/authentication/phone/send-otp/`. The website also uses a Vite `/api` proxy in development, so restart `npm run dev` after this frontend change; that makes local browser calls same-origin.

If the production website uses a domain other than `https://www.scrapiz.in`, add that exact origin too. Do not use `CORS_ALLOW_ALL_ORIGINS` in production.

## Account and checkout APIs used by this patch

- OTP/profile: `/api/authentication/phone/send-otp/`, `/verify/`, `/complete-profile/`, `/user/`
- Saved addresses: `/api/user/address/` and `/api/user/address/<id>/`
- Inventory catalog and customer orders: `/api/inventory/products/`, `/api/inventory/ordernos/`
- Create a marketplace pickup order: `POST /api/inventory/create-order/` with `items: [{ product_id, quantity }]`, `address_id`, coordinates, and pickup time.
- Customer UPI: `/api/booking/upi-profile/`
- Notification preferences: `/api/user/notification-preferences/`

The website now sends checkout basket entries through the inventory order endpoint. It resolves each selected marketplace item against the live inventory catalog by product name and stops with an error if an item has no server catalog match. The server remains responsible for authoritative rate calculations.

## Fix `POST /api/inventory/create-order/` returning `{"error":"Invalid token!"}`

The inspected `CreateOrderAPIView` reads the `Authorization` header and passes it directly to `jwt.decode()`. The shared website API normally sends `Bearer <jwt>`, so this view attempts to decode the literal `Bearer ` prefix as part of the JWT. It also initializes its module-level secret from `settings.SECRET_KEY`, while customer JWTs are issued with `settings.JWT_SECRET`.

The website now sends a raw JWT for this one legacy endpoint as a compatibility fix. Deploy this server correction as well, so the endpoint follows the same auth contract as other authenticated API views:

In `inventory/views.py`, use the configured JWT secret:

```python
JWT_SECRET = getattr(settings, "JWT_SECRET", settings.SECRET_KEY)
```

Before decoding in `CreateOrderAPIView.post`, normalize the authorization header:

```python
auth_header = request.headers.get("Authorization", "").strip()
if auth_header.startswith("Bearer "):
    token = auth_header[7:].strip()
elif auth_header.startswith("Token "):
    token = auth_header[6:].strip()
else:
    token = auth_header

payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
```

Keep the existing `x-auth-app` validation. After deploying, the website may switch this endpoint back to the standard `Bearer` scheme to match the shared `authenticate_request` flow.

## Backend work still needed for full payout support

The inspected customer API only stores UPI VPA and account holder name. It has no customer bank payout model/serializer/endpoint. The account UI presents the requested bank fields, but reports clearly that bank details cannot yet be saved. Add a secured customer bank-payout API and persistence/migration before enabling bank submission. Avoid collecting bank data into an endpoint that does not validate or store it.

The inventory order view should also be checked to ensure the chosen `pickup_time` and instructions are persisted. The inspected create-order view accepted pickup time in its request/response flow but did not appear to save a schedule field on the order model.
