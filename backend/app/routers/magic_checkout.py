from datetime import datetime, timedelta
from typing import Any, Dict
from fastapi import APIRouter, Request
from app.database.connection import coupons_collection, settings_collection

router = APIRouter(prefix="/api/magic-checkout", tags=["Magic Checkout"])


@router.api_route("/promotions", methods=["GET", "POST"])
async def magic_get_promotions():
    """Return active coupons/promotions for Razorpay Magic Checkout."""
    cursor = coupons_collection.find({"active": True})
    coupons = await cursor.to_list(length=50)

    promotions = []
    for c in coupons:
        code = str(c.get("code", "")).strip().upper()
        if not code:
            continue
        discount_ratio = float(c.get("discount", 0) or 0)
        discount_pct = int(round(discount_ratio * 100))
        promotions.append({
            "reference_id": str(c.get("_id", code)),
            "code": code,
            "description": c.get("description") or (f"Get {discount_pct}% OFF" if discount_pct > 0 else "Free Shipping"),
            "discount_type": "percentage" if discount_pct > 0 else "flat",
            "discount_value": discount_pct,
            "min_order_amount": 0,
        })

    return {"promotions": promotions}


@router.post("/apply-promotion")
async def magic_apply_promotion(request: Request):
    """Validate and apply a promotion code from Razorpay Magic Checkout."""
    try:
        payload: Dict[str, Any] = await request.json()
    except Exception:
        payload = {}

    code = str(payload.get("promo_code") or payload.get("code") or "").strip().upper()
    if not code:
        return {
            "success": False,
            "promo_code": "",
            "discount_amount": 0,
            "message": "Promotion code is required.",
        }

    coupon = await coupons_collection.find_one({"code": code, "active": True})
    if not coupon:
        return {
            "success": False,
            "promo_code": code,
            "discount_amount": 0,
            "message": "Invalid or expired coupon code.",
        }

    cart = payload.get("cart") or {}
    cart_total = int(cart.get("cart_total") or payload.get("cart_total") or 0)
    discount_ratio = float(coupon.get("discount", 0) or 0)
    discount_amount = int(round(cart_total * discount_ratio)) if discount_ratio > 0 else 0

    return {
        "success": True,
        "promo_code": code,
        "discount_amount": discount_amount,
        "message": f"Coupon {code} applied successfully.",
    }


@router.post("/shipping-info")
async def magic_shipping_info(request: Request):
    """Return serviceability, shipping fee, COD availability, and ETA for Razorpay Magic Checkout."""
    try:
        payload: Dict[str, Any] = await request.json()
    except Exception:
        payload = {}

    address = payload.get("address") or {}
    zipcode = str(address.get("zipcode") or address.get("pincode") or "").strip()

    # Basic 6-digit Indian pincode validation
    digits = "".join(ch for ch in zipcode if ch.isdigit())
    serviceable = len(digits) == 6 if zipcode else True

    site_settings = await settings_collection.find_one({"key": "site_settings"}) or {}
    shipping_cfg = site_settings.get("shipping") or {}
    std_fee_inr = float(shipping_cfg.get("standard_fee", 49) or 0)
    free_threshold_inr = float(shipping_cfg.get("free_shipping_threshold", 499) or 0)

    cart_total_paise = float(payload.get("cart_total") or 0)
    cart_total_inr = cart_total_paise / 100.0 if cart_total_paise > 0 else 0.0

    shipping_fee_paise = 0 if (cart_total_inr >= free_threshold_inr or cart_total_inr == 0) else int(round(std_fee_inr * 100))
    eta_date = (datetime.utcnow() + timedelta(days=6)).strftime("%Y-%m-%d")

    return {
        "serviceable": serviceable,
        "cod_serviceable": serviceable,
        "shipping_fee": shipping_fee_paise,
        "cod_fee": 0,
        "estimated_delivery_date": eta_date,
        "message": "Serviceable" if serviceable else "Invalid pincode",
    }
