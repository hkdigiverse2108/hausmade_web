import asyncio
import math
import re
from typing import List, Optional
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, HTTPException, Depends, Query
from app.schemas.models import UserUpdate, UpdateCartRequest
from app.database.connection import users_collection, orders_collection
from app.dependencies.auth_deps import get_current_user_email, get_admin_user
from app.security.auth import hash_password, verify_password

router = APIRouter(tags=["Users & Admin"])

@router.get("/api/user/profile")
async def get_profile(current_user_email: str = Depends(get_current_user_email)):
    print(f"\n[DIAGNOSTIC] get_profile called. current_user_email: '{current_user_email}'")
    try:
        all_users = await users_collection.find({}).to_list(length=None)
        print(f"[DIAGNOSTIC] Total users in DB: {len(all_users)}")
        for u in all_users:
            print(f"  - User: id={u.get('_id')}, name='{u.get('name')}', email='{u.get('email')}', mobile='{u.get('mobile')}', auth0_sub='{u.get('auth0_sub')}'")
    except Exception as e:
        print(f"[DIAGNOSTIC] Error fetching users list: {e}")
        
    if not current_user_email:
        raise HTTPException(status_code=401, detail="Authentication required")
        
    user = await users_collection.find_one({
        "$or": [
            {"email": current_user_email},
            {"mobile": current_user_email},
            {"auth0_sub": current_user_email}
        ]
    })
    
    if not user:
        print(f"[DIAGNOSTIC] User NOT found in database for email/mobile/sub '{current_user_email}'")
        raise HTTPException(status_code=404, detail="User not found")
        
    return {
        "status": "success",
        "user": {
            "name": user["name"],
            "email": user.get("email", ""),
            "mobile": user.get("mobile", ""),
            "address_line1": user.get("address_line1", ""),
            "address_line2": user.get("address_line2", ""),
            "city": user.get("city", ""),
            "state": user.get("state", ""),
            "zip_code": user.get("zip_code", ""),
            "country": user.get("country", ""),
            "addresses": user.get("addresses", []),
            "is_admin": user.get("is_admin", False),
            "cart": user.get("cart", []),
            "cart_updated_at": str(user.get("cart_updated_at")) if user.get("cart_updated_at") else ""
        }
    }


@router.post("/api/user/update")
async def update_profile(user_data: UserUpdate, current_user_email: str = Depends(get_current_user_email)):
    if not current_user_email:
        raise HTTPException(status_code=401, detail="Authentication required")
        
    user = await users_collection.find_one({
        "$or": [
            {"email": current_user_email},
            {"mobile": current_user_email},
            {"auth0_sub": current_user_email}
        ]
    })
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    update_doc = {}
    if user_data.name is not None:
        update_doc["name"] = user_data.name
    if user_data.email is not None:
        new_email = user_data.email.lower()
        if new_email != user.get("email"):
            existing = await users_collection.find_one({"email": new_email})
            if existing:
                raise HTTPException(status_code=400, detail="Email already in use")
            update_doc["email"] = new_email
    if user_data.mobile is not None:
        if user_data.mobile != user.get("mobile"):
            existing = await users_collection.find_one({"mobile": user_data.mobile})
            if existing:
                raise HTTPException(status_code=400, detail="Mobile number already in use")
            update_doc["mobile"] = user_data.mobile
            
    for field in ["address_line1", "address_line2", "city", "state", "zip_code", "country"]:
        val = getattr(user_data, field)
        if val is not None:
            update_doc[field] = val

    if user_data.addresses is not None:
        update_doc["addresses"] = [addr.dict() for addr in user_data.addresses]

    if user_data.password is not None:
        if not user_data.current_password:
            raise HTTPException(status_code=400, detail="Current password is required to change password")
        
        if user.get("password"):
            if not verify_password(user_data.current_password, user["password"]):
                raise HTTPException(status_code=400, detail="Incorrect current password")
        
        update_doc["password"] = hash_password(user_data.password)
            
    if update_doc:
        await users_collection.update_one({"_id": user["_id"]}, {"$set": update_doc})
        
    updated_user = await users_collection.find_one({"_id": user["_id"]})
    return {
        "status": "success",
        "user": {
            "name": updated_user["name"],
            "email": updated_user.get("email", ""),
            "mobile": updated_user.get("mobile", ""),
            "address_line1": updated_user.get("address_line1", ""),
            "address_line2": updated_user.get("address_line2", ""),
            "city": updated_user.get("city", ""),
            "state": updated_user.get("state", ""),
            "zip_code": updated_user.get("zip_code", ""),
            "country": updated_user.get("country", ""),
            "addresses": updated_user.get("addresses", []),
            "is_admin": updated_user.get("is_admin", False)
        }
    }

@router.get("/api/admin/stats")
async def get_admin_stats(admin: dict = Depends(get_admin_user)):
    orders = await orders_collection.find(
        {"status": {"$ne": "pending_payment"}},
        {"grandTotal": 1, "fulfillment.status": 1, "fulfillment.status_type": 1}
    ).to_list(length=None)
    customer_count = await users_collection.count_documents({"is_admin": {"$ne": True}})

    # Orders coming back to us (RTO) are not sales, so they are left out of revenue
    def is_returned(order):
        f = order.get("fulfillment") or {}
        st = str(f.get("status") or "").lower()
        return "rto" in st or "return" in st or str(f.get("status_type") or "").upper() == "RT"
    orders = [o for o in orders if not is_returned(o)]

    total_revenue = 0.0
    for order in orders:
        try:
            total_revenue += float(order.get("grandTotal", 0.0))
        except (ValueError, TypeError):
            pass
            
    order_count = len(orders)
    average_order_value = total_revenue / order_count if order_count > 0 else 0.0
    
    return {
        "total_revenue": total_revenue,
        "order_count": order_count,
        "customer_count": customer_count,
        "average_order_value": average_order_value
    }

@router.get("/api/admin/users")
async def get_admin_users(admin: dict = Depends(get_admin_user)):
    users = await users_collection.find(
        {},
        {"name": 1, "email": 1, "mobile": 1, "is_admin": 1, "created_at": 1}
    ).to_list(length=None)
    cleaned_users = []
    for user in users:
        cleaned_users.append({
            "id": str(user.get("_id")),
            "name": user.get("name", ""),
            "email": user.get("email", ""),
            "mobile": user.get("mobile", ""),
            "is_admin": user.get("is_admin", False),
            "created_at": str(user.get("created_at", ""))
        })
    return cleaned_users

@router.get("/api/admin/recent-users")
async def get_admin_recent_users(admin: dict = Depends(get_admin_user)):
    customers = await users_collection.find(
        {"is_admin": {"$ne": True}},
        {"name": 1, "email": 1, "mobile": 1, "created_at": 1}
    ).sort("created_at", -1).limit(5).to_list(length=5)
    
    recent = []
    for u in customers:
        recent.append({
            "id": str(u.get("_id")),
            "name": u.get("name", ""),
            "email": u.get("email", ""),
            "mobile": u.get("mobile", ""),
            "created_at": str(u.get("created_at", ""))
        })
    return recent

def _get_order_shipment_status(order: dict) -> str:
    f = order.get("fulfillment") or {}
    if order.get("status") == "cancelled" or str(f.get("status") or "").lower() == "cancelled":
        return "Cancelled"
    raw_status = str(f.get("status") or "").lower()
    is_rto_type = str(f.get("status_type") or "").upper() == "RT"
    if f.get("awb") and (is_rto_type or "rto" in raw_status or "return" in raw_status):
        if "delivered" in raw_status or "returned" in raw_status:
            return "Returned to Origin"
        return "RTO - In transit"
    if order.get("status") == "delivered" or raw_status == "delivered":
        return "Delivered"
    if not f or not f.get("awb"):
        return "Unfulfilled"
    if "delivered" in raw_status:
        return "Delivered"
    if any(k in raw_status for k in ("out for delivery", "transit", "dispatched", "shipped", "in-transit")):
        return "In transit"
    if f.get("pickup_scheduled") or "pickup" in raw_status or "scheduled" in raw_status:
        return "Ready for pickup"
    return "Ready to ship"


_IST_TZ = timezone(timedelta(hours=5, minutes=30))


def _to_ist_yyyymmdd(val) -> str:
    if not val:
        return ""
    if isinstance(val, datetime):
        dt = val if val.tzinfo else val.replace(tzinfo=timezone.utc)
        return dt.astimezone(_IST_TZ).strftime("%Y-%m-%d")
    s = str(val).strip()
    if re.match(r"^\d{4}-\d{2}-\d{2}$", s):
        return s
    try:
        if s.endswith("Z"):
            s = s[:-1] + "+00:00"
        dt = datetime.fromisoformat(s)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(_IST_TZ).strftime("%Y-%m-%d")
    except Exception:
        return s[:10] if len(s) >= 10 else ""


def _to_timestamp(val) -> float:
    if not val:
        return 0.0
    if isinstance(val, datetime):
        dt = val if val.tzinfo else val.replace(tzinfo=timezone.utc)
        return dt.timestamp()
    s = str(val).strip()
    try:
        if s.endswith("Z"):
            s = s[:-1] + "+00:00"
        dt = datetime.fromisoformat(s)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.timestamp()
    except Exception:
        return 0.0


def _get_status_sort_time(order: dict) -> float:
    f = order.get("fulfillment") or {}
    created = _to_timestamp(order.get("created_at"))
    shipped = _to_timestamp(f.get("shipped_at"))
    st = _get_order_shipment_status(order)
    if st == "Unfulfilled":
        return created
    if st in ("Ready to ship", "Ready for pickup"):
        return shipped or created
    if st == "Cancelled":
        return _to_timestamp(order.get("cancelled_at")) or _to_timestamp(f.get("status_updated_at")) or created
    return _to_timestamp(f.get("status_updated_at")) or shipped or created


@router.get("/api/admin/orders")
async def get_admin_orders(
    admin: dict = Depends(get_admin_user),
    page: Optional[int] = Query(None, ge=1),
    limit: Optional[int] = Query(None, ge=1, le=500),
    source: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    shipment_status: Optional[str] = Query(None),
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
    dates: Optional[str] = Query(None),
    summary_only: bool = Query(False),
):
    try:
        from app.routers.orders import sync_delhivery_orders_live_status
        # Run live status sync as a non-blocking background task
        asyncio.create_task(sync_delhivery_orders_live_status(limit=200, force=False))
    except Exception as e:
        print(f"Auto-sync live status trigger error: {e}")

    query: dict = {"status": {"$ne": "pending_payment"}}
    if source == "online":
        query["isOffline"] = {"$ne": True}
    elif source == "offline":
        query["isOffline"] = True

    search_trimmed = (search or "").strip()
    if search_trimmed:
        pattern = re.escape(search_trimmed)
        regex_filter = {"$regex": pattern, "$options": "i"}
        query["$or"] = [
            {"orderId": regex_filter},
            {"shippingAddress.fullName": regex_filter},
            {"shippingAddress.email": regex_filter},
            {"shippingAddress.phone": regex_filter},
            {"cartItems.title": regex_filter},
            {"fulfillment.awb": regex_filter},
        ]

    projection = None
    if summary_only:
        projection = {
            "_id": 1,
            "orderId": 1,
            "grandTotal": 1,
            "created_at": 1,
            "isOffline": 1,
            "status": 1,
            "fulfillment.status": 1,
            "fulfillment.status_type": 1,
            "fulfillment.awb": 1,
            "fulfillment.pickup_scheduled": 1,
            "shippingAddress.phone": 1,
            "shippingAddress.email": 1,
        }

    status_list = [s.strip() for s in (shipment_status or "").split(",") if s.strip()]
    date_list = [d.strip() for d in (dates or "").split(",") if d.strip()]
    needs_python_filter = bool(status_list or date_from or date_to or date_list)

    if not needs_python_filter and (page is not None or limit is not None):
        cur_page = page or 1
        cur_limit = limit or 25
        total = await orders_collection.count_documents(query)
        cursor = (
            orders_collection.find(query, projection)
            .sort("created_at", -1)
            .skip((cur_page - 1) * cur_limit)
            .limit(cur_limit)
        )
        orders = await cursor.to_list(length=cur_limit)
        for order in orders:
            order["_id"] = str(order["_id"])
        total_pages = max(1, math.ceil(total / cur_limit)) if cur_limit else 1
        return {
            "orders": orders,
            "total": total,
            "page": cur_page,
            "limit": cur_limit,
            "totalPages": total_pages,
        }

    orders = await orders_collection.find(query, projection).sort("created_at", -1).to_list(length=None)
    for order in orders:
        order["_id"] = str(order["_id"])
    try:
        orders.sort(key=lambda x: str(x.get("created_at", "")), reverse=True)
    except Exception as e:
        print(f"Error sorting admin orders: {e}")

    if needs_python_filter:
        if status_list:
            status_set = set(status_list)
            orders = [o for o in orders if _get_order_shipment_status(o) in status_set]
            orders.sort(key=_get_status_sort_time, reverse=True)
        if date_from or date_to:
            filtered_by_range = []
            for o in orders:
                day = _to_ist_yyyymmdd(o.get("created_at"))
                if not day:
                    continue
                if date_from and day < date_from:
                    continue
                if date_to and day > date_to:
                    continue
                filtered_by_range.append(o)
            orders = filtered_by_range
        elif date_list:
            date_set = set(date_list)
            orders = [o for o in orders if _to_ist_yyyymmdd(o.get("created_at")) in date_set]

    if page is not None or limit is not None:
        cur_page = page or 1
        cur_limit = limit or 25
        total = len(orders)
        start_idx = (cur_page - 1) * cur_limit
        paged_orders = orders[start_idx : start_idx + cur_limit]
        total_pages = max(1, math.ceil(total / cur_limit)) if cur_limit else 1
        return {
            "orders": paged_orders,
            "total": total,
            "page": cur_page,
            "limit": cur_limit,
            "totalPages": total_pages,
        }

    return orders

@router.get("/api/admin/subscriptions")
async def get_admin_subscriptions(admin: dict = Depends(get_admin_user)):
    orders = await orders_collection.find(
        {"status": {"$ne": "pending_payment"}, "cartItems.isSubscription": True},
        {
            "orderId": 1,
            "cartItems": 1,
            "shippingAddress.fullName": 1,
            "shippingAddress.email": 1,
            "shippingAddress.phone": 1,
            "user_email": 1,
            "subscription_status": 1,
            "created_at": 1,
        }
    ).to_list(length=None)
    subscriptions = []
    for o in orders:
        cart_items = o.get("cartItems", [])
        sub_items = [item for item in cart_items if item.get("isSubscription")]
        if sub_items:
            for item in sub_items:
                subscriptions.append({
                    "orderId": o.get("orderId"),
                    "dbId": str(o.get("_id")),
                    "customerName": o.get("shippingAddress", {}).get("fullName", "Customer"),
                    "email": o.get("shippingAddress", {}).get("email", o.get("user_email", "")),
                    "phone": o.get("shippingAddress", {}).get("phone", ""),
                    "productTitle": item.get("title", "Botanical Soap"),
                    "packId": item.get("packId"),
                    "quantity": item.get("quantity", 1),
                    "frequency": item.get("frequency", "monthly"),
                    "status": o.get("subscription_status", "active"),
                    "created_at": str(o.get("created_at", ""))
                })
    return subscriptions

@router.put("/api/admin/subscriptions/{order_id}/status")
async def update_subscription_status(order_id: str, payload: dict, admin: dict = Depends(get_admin_user)):
    new_status = payload.get("status")
    if new_status not in ["active", "paused", "cancelled"]:
        raise HTTPException(status_code=400, detail="Invalid subscription status")
        
    # Search by orderId first
    order = await orders_collection.find_one({"orderId": order_id})
    if not order:
        # Try finding by MongoDB ID
        from bson import ObjectId
        try:
            order = await orders_collection.find_one({"_id": ObjectId(order_id)})
        except Exception:
            try:
                order = await orders_collection.find_one({"_id": order_id})
            except Exception:
                pass
                
    if not order:
        raise HTTPException(status_code=404, detail="Order matching subscription not found")
        
    await orders_collection.update_one(
        {"_id": order["_id"]},
        {"$set": {"subscription_status": new_status}}
    )
    return {"status": "success", "message": f"Subscription status updated to {new_status}"}

@router.post("/api/user/cart")
async def update_cart(cart_data: UpdateCartRequest, current_user_email: str = Depends(get_current_user_email)):
    if not current_user_email:
        raise HTTPException(status_code=401, detail="Authentication required")
        
    user = await users_collection.find_one({
        "$or": [
            {"email": current_user_email},
            {"mobile": current_user_email},
            {"auth0_sub": current_user_email}
        ]
    })
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    # Convert cart items to list of dicts
    cart_list = [item.dict() for item in cart_data.cartItems]
    
    await users_collection.update_one(
        {"_id": user["_id"]},
        {"$set": {
            "cart": cart_list,
            "cart_updated_at": datetime.utcnow()
        }}
    )
    return {"status": "success", "message": "Cart synchronized successfully"}

@router.get("/api/admin/active-carts")
async def get_admin_active_carts(admin: dict = Depends(get_admin_user)):
    # Find all users with a non-empty cart array
    users_with_carts = await users_collection.find({
        "cart": {"$exists": True, "$ne": []}
    }).to_list(length=None)
    
    active_carts = []
    for u in users_with_carts:
        # Check how many orders they've placed
        user_email = u.get("email", "")
        user_mobile = u.get("mobile", "")
        
        order_query = []
        if user_email:
            order_query.append({"user_email": user_email})
            order_query.append({"shippingAddress.email": user_email})
        if user_mobile:
            order_query.append({"shippingAddress.phone": user_mobile})
            
        order_count = 0
        if order_query:
            order_count = await orders_collection.count_documents({"$or": order_query})
            
        active_carts.append({
            "id": str(u.get("_id")),
            "name": u.get("name") or "Guest Customer",
            "email": user_email,
            "mobile": user_mobile,
            "cart": u.get("cart", []),
            "cart_updated_at": str(u.get("cart_updated_at")) if u.get("cart_updated_at") else "",
            "order_count": order_count
        })
        
    return active_carts

