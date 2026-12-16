import React, { useState, useEffect, useRef } from 'react';
import { X, CheckCircle2, ShieldCheck, CreditCard, Truck, Smartphone, Banknote, ArrowRight, ArrowLeft, Loader2, Compass, Navigation } from 'lucide-react';
import confetti from 'canvas-confetti';
import { placeOrder, updateUserProfile, validateCoupon, getActiveCoupons, createSubscription, createCashfreeSession, verifyCashfreePayment, createRazorpaySession, verifyRazorpayPayment } from '../utils/api';

export default function CheckoutModal({ isOpen, onClose, cartItems, onOrderComplete, token, user, settings }) {
  const [step, setStep] = useState('shipping'); // 'shipping', 'payment', 'success'
  const [paymentMethod, setPaymentMethod] = useState('cashfree'); // 'cashfree', 'razorpay', 'cod'
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [activeCoupons, setActiveCoupons] = useState([]);

  // Load Cashfree SDK dynamically
  const loadCashfree = () => {
    return new Promise((resolve) => {
      if (window.Cashfree) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  // Load Razorpay SDK dynamically
  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  useEffect(() => {
    if (isOpen) {
      getActiveCoupons()
        .then(data => setActiveCoupons(data))
        .catch(err => console.error("Failed to load active coupons", err));
    }
  }, [isOpen]);
  const [orderId, setOrderId] = useState('');
  const [paidTotal, setPaidTotal] = useState('0.00');
  const preConfirmUrl = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [selectedAddressId, setSelectedAddressId] = useState('custom');
  const [saveToProfile, setSaveToProfile] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    pincode: '',
    state: 'Gujarat'
  });

  useEffect(() => {
    if (isOpen) {
      setStep('shipping');
      setLoading(false);
      setError('');
      const defaultMethod = settings?.cashfree?.active
        ? 'cashfree'
        : (settings?.razorpay?.active ? 'razorpay' : 'cod');
      setPaymentMethod(defaultMethod);
      // Reset coupon states on open
      setCoupon('');
      setDiscount(0);
      setCouponApplied(false);
      setAppliedCoupon(null);

      if (user) {
        setFormData({
          fullName: (user.name && !user.name.startsWith('Member ')) ? user.name : '',
          email: user.email || '',
          phone: user.mobile || '',
          address: '',
          city: '',
          pincode: '',
          state: 'Gujarat'
        });
      }
    }
  }, [user, isOpen]);

  const rawSubtotal = cartItems.reduce((acc, item) => acc + parseFloat(item.totalPrice), 0);
  const couponDiscountAmountNum = Number((rawSubtotal * discount).toFixed(2));
  const isOnlinePayment = paymentMethod !== 'cod';
  const amountAfterCoupon = Math.max(0, rawSubtotal - couponDiscountAmountNum);
  const onlineDiscountAmountNum = isOnlinePayment ? Number((amountAfterCoupon * 0.05).toFixed(2)) : 0;
  const totalDiscountNum = Number((couponDiscountAmountNum + onlineDiscountAmountNum).toFixed(2));
  const discountAmount = totalDiscountNum.toFixed(2);
  const isFreeShipping = appliedCoupon && (appliedCoupon.discount === 0 || appliedCoupon.code.toUpperCase().includes('FREE') || appliedCoupon.description?.toLowerCase().includes('free'));
  
  const stdShippingFee = settings?.shipping?.standard_fee ?? 49;
  const freeThreshold = settings?.shipping?.free_shipping_threshold ?? 499;
  
  const shippingFee = (rawSubtotal >= freeThreshold || rawSubtotal === 0 || isFreeShipping) ? 0 : stdShippingFee;
  const grandTotal = Math.max(0, rawSubtotal - totalDiscountNum + shippingFee).toFixed(2);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!coupon.trim()) return;
    try {
      const data = await validateCoupon(coupon.trim());
      setDiscount(data.discount);
      setAppliedCoupon(data);
      setCouponApplied(true);

      // Trigger beautiful firecrackers / confetti celebration!
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.65 },
        colors: ['#7A8B6F', '#C97C5D', '#3A2E26', '#E6D5C3']
      });

      // Side bursts simulating firecrackers
      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#7A8B6F', '#C97C5D', '#E6D5C3']
        });
      }, 150);

      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#7A8B6F', '#C97C5D', '#E6D5C3']
        });
      }, 300);

    } catch (err) {
      alert(err.message || 'Invalid coupon code.');
    }
  };

  const getAvailableAddresses = () => {
    const list = [];
    if (user) {
      if (user.addresses && user.addresses.length > 0) {
        return user.addresses;
      }
      if (user.address_line1 || user.city) {
        list.push({
          id: 'legacy-profile',
          label: 'Saved Address',
          address_line1: user.address_line1 || '',
          address_line2: user.address_line2 || '',
          city: user.city || '',
          state: user.state || 'Gujarat',
          zip_code: user.zip_code || '',
          country: user.country || 'India',
          is_default: true
        });
      }
    }
    return list;
  };

  const availableAddresses = getAvailableAddresses();

  useEffect(() => {
    if (user) {
      const addrs = getAvailableAddresses();
      if (addrs.length > 0) {
        const defaultAddr = addrs.find(a => a.is_default) || addrs[0];
        setSelectedAddressId(defaultAddr.id);
        setFormData({
          fullName: (user.name && !user.name.startsWith('Member ')) ? user.name : '',
          email: user.email || '',
          phone: user.mobile || '',
          address: `${defaultAddr.address_line1}${defaultAddr.address_line2 ? `, ${defaultAddr.address_line2}` : ''}`,
          city: defaultAddr.city || '',
          pincode: defaultAddr.zip_code || '',
          state: defaultAddr.state || 'Gujarat'
        });
      } else {
        setSelectedAddressId('custom');
        setFormData({
          fullName: (user.name && !user.name.startsWith('Member ')) ? user.name : '',
          email: user.email || '',
          phone: user.mobile || '',
          address: '',
          city: '',
          pincode: '',
          state: 'Gujarat'
        });
      }
      
      // Determine default payment method
      if (settings?.cashfree?.active) {
        setPaymentMethod('cashfree');
      } else if (settings?.razorpay?.active) {
        setPaymentMethod('razorpay');
      } else {
        setPaymentMethod('cod');
      }
    }
  }, [user, isOpen, settings]);

  // Give the confirmation screen its own URL: /order-confirmed?id=HM-XXXXXX
  useEffect(() => {
    if (step !== 'success' || !orderId) return;
    if (window.location.pathname !== '/order-confirmed') {
      preConfirmUrl.current = window.location.pathname + window.location.search + window.location.hash;
      window.history.pushState(null, '', `/order-confirmed?id=${encodeURIComponent(orderId)}`);
    }
    const handlePopState = () => {
      if (window.location.pathname !== '/order-confirmed') {
        preConfirmUrl.current = null;
        onClose();
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [step, orderId, onClose]);

  if (!isOpen) return null;

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'pincode') {
      const cleaned = value.replace(/\D/g, '').slice(0, 6);
      setFormData(prev => ({ ...prev, pincode: cleaned }));
      
      if (cleaned.length === 6) {
        fetch(`https://api.postalpincode.in/pincode/${cleaned}`)
          .then(res => res.json())
          .then(data => {
            if (data && data[0] && data[0].Status === 'Success') {
              const postOffice = data[0].PostOffice[0];
              if (postOffice) {
                setFormData(prev => ({
                  ...prev,
                  city: postOffice.District || postOffice.Block || postOffice.Name || prev.city,
                  state: postOffice.State || prev.state
                }));
              }
            }
          })
          .catch(err => console.error("Error auto-fetching pincode details:", err));
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleProceedToPayment = (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phone || !formData.email || !formData.address || !formData.pincode) {
      alert('Please fill in all required shipping fields.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      alert('Please enter a valid email address.');
      return;
    }
    setStep('payment');
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    setError('');
    const generatedId = 'HM-' + Math.floor(100000 + Math.random() * 900000);

    const orderData = {
      orderId: generatedId,
      shippingAddress: formData,
      cartItems: cartItems.map(item => ({
        packId: item.packId,
        title: item.title,
        count: item.count,
        isSubscription: item.isSubscription,
        frequency: item.frequency || null,
        price: String(item.unitPrice || item.packPrice || item.price || 0),
        unitPrice: String(item.unitPrice),
        packPrice: String(item.packPrice),
        quantity: item.quantity,
        totalPrice: String(item.totalPrice),
        image: item.image
      })),
      subtotal: parseFloat(rawSubtotal.toFixed(2)),
      discountAmount: parseFloat(discountAmount),
      couponDiscountAmount: couponDiscountAmountNum,
      onlineDiscountAmount: onlineDiscountAmountNum,
      couponCode: couponApplied && appliedCoupon?.code ? appliedCoupon.code : null,
      shippingFee: parseFloat(shippingFee),
      grandTotal: parseFloat(grandTotal),
      paymentMethod: paymentMethod
    };

    try {
      // If saving this address to profile
      if (saveToProfile && user) {
        try {
          const newAddr = {
            id: `addr-${Date.now()}`,
            label: 'Shipping Address',
            address_line1: formData.address,
            address_line2: '',
            city: formData.city,
            state: formData.state,
            zip_code: formData.pincode,
            country: 'India',
            is_default: !(user.addresses && user.addresses.length > 0)
          };
          const updatedAddresses = user.addresses ? [...user.addresses, newAddr] : [newAddr];
          const payload = {
            addresses: updatedAddresses
          };
          await updateUserProfile(payload, token);
        } catch (e) {
          console.error("Failed to auto-save address to profile", e);
        }
      }

      const subItem = null;
      const isCashfreeActive = settings?.cashfree?.active && paymentMethod === 'cashfree';
      const isRazorpayActive = settings?.razorpay?.active && paymentMethod === 'razorpay';

      if (isCashfreeActive) {
        let createdOrderId = generatedId;
        if (subItem) {
          const subPayload = {
            durationMonths: subItem.subscriptionDetails?.durationMonths || 6,
            soapsPerMonth: subItem.subscriptionDetails?.soapsPerMonth || subItem.count || 2,
            deliveryFrequency: subItem.subscriptionDetails?.deliveryFrequency || (subItem.frequency?.toLowerCase().includes('3') ? 'every_3_months' : 'monthly'),
            customerName: formData.fullName,
            customerPhone: formData.phone,
            customerEmail: formData.email || null,
            shippingAddress: {
              fullName: formData.fullName,
              email: formData.email || null,
              phone: formData.phone,
              address: formData.address,
              city: formData.city,
              pincode: formData.pincode,
              state: formData.state || 'Gujarat'
            },
            paymentMethod: paymentMethod.toUpperCase()
          };
          const res = await createSubscription(subPayload, token);
          createdOrderId = res.subscription.subscriptionId;
        } else {
          await placeOrder(orderData, token);
        }

        const isLoaded = await loadCashfree();
        if (!isLoaded) {
          throw new Error("Failed to load Cashfree payment SDK.");
        }

        const sessionPayload = {
          orderId: createdOrderId,
          grandTotal: parseFloat(grandTotal),
          customerName: formData.fullName,
          customerPhone: formData.phone,
          customerEmail: formData.email,
          returnUrl: `${window.location.origin}/?payment=verify&order_id=${createdOrderId}`
        };

        const sessionResponse = await createCashfreeSession(sessionPayload);
        
        const cashfree = window.Cashfree({
          mode: settings.cashfree.mode === 'live' ? 'production' : 'sandbox'
        });

        await cashfree.checkout({
          paymentSessionId: sessionResponse.payment_session_id,
          redirectTarget: "_self"
        });
        return;
      }
      
      if (isRazorpayActive) {
        let createdOrderId = generatedId;
        if (subItem) {
          const subPayload = {
            durationMonths: subItem.subscriptionDetails?.durationMonths || 6,
            soapsPerMonth: subItem.subscriptionDetails?.soapsPerMonth || subItem.count || 2,
            deliveryFrequency: subItem.subscriptionDetails?.deliveryFrequency || (subItem.frequency?.toLowerCase().includes('3') ? 'every_3_months' : 'monthly'),
            customerName: formData.fullName,
            customerPhone: formData.phone,
            customerEmail: formData.email || null,
            shippingAddress: {
              fullName: formData.fullName,
              email: formData.email || null,
              phone: formData.phone,
              address: formData.address,
              city: formData.city,
              pincode: formData.pincode,
              state: formData.state || 'Gujarat'
            },
            paymentMethod: paymentMethod.toUpperCase()
          };
          const res = await createSubscription(subPayload, token);
          createdOrderId = res.subscription.subscriptionId;
        } else {
          await placeOrder(orderData, token);
        }

        const isLoaded = await loadRazorpay();
        if (!isLoaded) {
          throw new Error("Failed to load Razorpay payment SDK.");
        }

        // Clean & format phone number for Razorpay (10 digits without spaces or symbols)
        const rawPhone = (formData.phone || user?.mobile || user?.phone || '').toString().trim();
        const digitsOnly = rawPhone.replace(/\D/g, '');
        const formattedPhone = (digitsOnly.length === 12 && digitsOnly.startsWith('91')) 
          ? digitsOnly.slice(2) 
          : (digitsOnly.length >= 10 ? digitsOnly.slice(-10) : digitsOnly);

        const sessionPayload = {
          orderId: createdOrderId,
          grandTotal: parseFloat(grandTotal),
          customerName: formData.fullName || user?.name || '',
          customerPhone: formattedPhone || rawPhone,
          customerEmail: formData.email || user?.email || ''
        };

        const sessionResponse = await createRazorpaySession(sessionPayload);
        
        const options = {
          key: sessionResponse.key_id,
          amount: sessionResponse.amount,
          currency: sessionResponse.currency,
          name: "Hausmade",
          description: "Artisanal Soap Purchase",
          image: settings?.logo_url || "https://example.com/logo.png",
          order_id: sessionResponse.razorpay_order_id,
          one_click_checkout: true,
          show_coupons: true,
          handler: async function (response) {
            try {
              await verifyRazorpayPayment({
                orderId: createdOrderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              });
              if (typeof window.fbq === 'function') {
                window.fbq('track', 'Purchase', {
                  value: parseFloat(grandTotal) || 0,
                  currency: 'INR',
                  content_type: 'product',
                  content_ids: cartItems.map(i => i.packId || i.id).filter(Boolean),
                  num_items: cartItems.reduce((s, i) => s + (i.quantity || 1), 0)
                });
              }
              window.location.href = `/?payment=verify&order_id=${createdOrderId}&method=razorpay`;
            } catch (err) {
              setError(err.message || "Payment verification failed.");
              setLoading(false);
            }
          },
          prefill: {
            name: formData.fullName || user?.name || '',
            email: formData.email || user?.email || '',
            contact: formattedPhone || rawPhone
          },
          notes: {
            customer_name: formData.fullName || user?.name || '',
            customer_phone: formattedPhone || rawPhone,
            customer_email: formData.email || user?.email || '',
            shipping_address: `${formData.address || ''}, ${formData.city || ''}, ${formData.pincode || ''}`
          },
          theme: {
            color: "#3A2E26"
          },
          modal: {
            ondismiss: function() {
              setLoading(false);
            }
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (response){
          setError(response.error.description || "Payment failed.");
          setLoading(false);
        });
        rzp.open();
        return;
      }

      if (subItem) {
        const subPayload = {
          durationMonths: subItem.subscriptionDetails?.durationMonths || 6,
          soapsPerMonth: subItem.subscriptionDetails?.soapsPerMonth || subItem.count || 2,
          deliveryFrequency: subItem.subscriptionDetails?.deliveryFrequency || (subItem.frequency?.toLowerCase().includes('3') ? 'every_3_months' : 'monthly'),
          customerName: formData.fullName,
          customerPhone: formData.phone,
          customerEmail: formData.email || null,
          shippingAddress: {
            fullName: formData.fullName,
            email: formData.email || null,
            phone: formData.phone,
            address: formData.address,
            city: formData.city,
            pincode: formData.pincode,
            state: formData.state || 'Gujarat'
          },
          paymentMethod: paymentMethod === 'cod' ? 'Cash on Delivery' : paymentMethod.toUpperCase()
        };
        const res = await createSubscription(subPayload, token);
        setOrderId(res.subscription.subscriptionId);
      } else {
        await placeOrder(orderData, token);
        setOrderId(generatedId);
      }
      if (typeof window.fbq === 'function') {
        window.fbq('track', 'Purchase', {
          value: parseFloat(grandTotal) || 0,
          currency: 'INR',
          content_type: 'product',
          content_ids: cartItems.map(i => i.packId || i.id).filter(Boolean),
          num_items: cartItems.reduce((s, i) => s + (i.quantity || 1), 0)
        });
      }
      setPaidTotal(grandTotal);
      setStep('success');
      if (onOrderComplete) onOrderComplete();
    } catch (err) {
      setError(err.message || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (window.location.pathname === '/order-confirmed') {
      window.history.replaceState(null, '', preConfirmUrl.current || '/products');
      preConfirmUrl.current = null;
    }
    onClose();
  };

  const handleSelectAddress = (addr) => {
    setSelectedAddressId(addr.id);
    setFormData({
      fullName: (user?.name && !user?.name.startsWith('Member ')) ? user.name : '',
      email: user?.email || '',
      phone: user?.mobile || '',
      address: `${addr.address_line1}${addr.address_line2 ? `, ${addr.address_line2}` : ''}`,
      city: addr.city || '',
      pincode: addr.zip_code || '',
      state: addr.state || 'Gujarat'
    });
  };

  const handleSelectCustomAddress = () => {
    setSelectedAddressId('custom');
    setFormData({
      fullName: (user?.name && !user?.name.startsWith('Member ')) ? user.name : '',
      email: user?.email || '',
      phone: user?.mobile || '',
      address: '',
      city: '',
      pincode: '',
      state: 'Gujarat'
    });
  };

  return (
    <div className="fixed inset-0 z-50 w-full h-full bg-gradient-to-br from-[#FDFBF7] via-[#F5F1E8] to-[#EAE3D2] text-[#3A2E26] overflow-x-hidden overflow-y-auto flex flex-col animate-fadeIn font-sans">
      {/* Background Accents */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#7A8B6F]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-[#C97C5D]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Nav Bar */}
      <div className="sticky top-0 bg-white/70 backdrop-blur-xl border-b border-[#3A2E26]/10 px-4 sm:px-6 py-4 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            onClick={handleClose}
            className="w-10 h-10 rounded-full border border-[#3A2E26]/15 flex items-center justify-center text-[#3A2E26] hover:bg-[#3A2E26]/5 transition-all cursor-pointer shrink-0"
            title="Back to Shop"
            aria-label="Back to Shop"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <div 
            className="flex items-center gap-2 sm:gap-2.5 cursor-pointer hover:opacity-80 transition-opacity" 
            onClick={() => window.location.href = '/'}
            title="Go to Homepage"
          >
            {settings?.logo_url && (
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#C97C5D] flex items-center justify-center text-white overflow-hidden shrink-0">
                <img src={settings.logo_url} alt="Logo" className="w-full h-full object-cover" />
              </div>
            )}
            <div>
              <h1 className="font-serif-brand text-lg sm:text-2xl font-bold tracking-tight text-[#3A2E26] block leading-none">
                Hausmade<span className="text-xs align-top font-sans text-[#C97C5D]">™</span>
              </h1>
              <p className="text-[9px] uppercase tracking-widest text-[#7A8B6F] font-bold mt-1 hidden sm:block">Secure SSL Encrypted Checkout Gate</p>
            </div>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#7A8B6F] bg-[#7A8B6F]/5 border border-[#7A8B6F]/10 px-3 py-1.5 rounded-full select-none shrink-0">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Secure Checkout</span>
        </div>
      </div>

      {/* Main Grid Container */}
      <div className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col lg:flex-row gap-8 relative z-10">
        
        {step === 'success' ? (
          /* STEP 3: SUCCESS / CONFIRMATION (Full Center Layout) */
          <div className="w-full max-w-xl mx-auto bg-[#FDFBF7] border border-[#3A2E26]/10 rounded-none p-8  text-center space-y-6 self-center my-auto">
            <div className="w-20 h-20 bg-[#7A8B6F]/20 text-[#7A8B6F] rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-12 h-12" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-widest text-[#C97C5D]">Order Confirmed!</span>
              <h3 className="font-serif-brand text-3xl font-bold text-[#3A2E26]">Thank You, {formData.fullName.split(' ')[0]}!</h3>
              <p className="text-sm text-gray-600">Your Hausmade™ Kesar Soap order has been placed successfully.</p>
            </div>

            <div className="p-5 rounded-none bg-[#F5F1E8] border border-[#3A2E26]/10 text-left space-y-2 text-xs">
              <div className="flex justify-between font-bold text-sm border-b pb-2">
                <span>Order ID:</span>
                <span className="text-[#C97C5D]">{orderId}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Delivery:</span>
                <span className="font-bold text-[#7A8B6F]">3-5 Business Days</span>
              </div>
              <div className="flex justify-between">
                <span>Payment Method:</span>
                <span className="font-bold uppercase">{paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-semibold">₹{rawSubtotal.toFixed(2)}</span>
              </div>
              {couponApplied && couponDiscountAmountNum > 0 && (
                <div className="flex justify-between text-[#C97C5D]">
                  <span>Coupon Discount ({(discount * 100).toFixed(0)}%):</span>
                  <span className="font-semibold">-₹{couponDiscountAmountNum.toFixed(2)}</span>
                </div>
              )}
              {isOnlinePayment && onlineDiscountAmountNum > 0 && (
                <div className="flex justify-between text-[#7A8B6F]">
                  <span>Online Payment Discount (5%):</span>
                  <span className="font-semibold">-₹{onlineDiscountAmountNum.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping:</span>
                <span className="font-semibold">{shippingFee === 0 ? 'FREE' : `₹${shippingFee.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="font-bold">Total {isOnlinePayment ? 'Paid' : 'Payable'}:</span>
                <span className="font-bold text-[#C97C5D]">₹{paidTotal}</span>
              </div>
            </div>

            <p className="text-xs text-gray-500">A confirmation SMS & email has been sent to {formData.phone || 'your mobile'}.</p>

            <button
              onClick={handleClose}
              className="px-8 py-3 bg-[#3A2E26] hover:bg-black text-white font-bold text-xs uppercase tracking-widest rounded-none transition-all cursor-pointer "
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            {/* Left Side: Shipping Address & Payment options */}
            <div className="flex-1 space-y-6">
              
              {/* Progress Indicator */}
              <div className="bg-[#FDFBF7] border border-[#3A2E26]/10 rounded-none p-3.5 sm:p-4 flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-[11px] sm:text-xs font-bold shadow-xs">
                <span className={`flex items-center gap-1.5 ${step === 'shipping' ? 'text-[#C97C5D]' : 'text-gray-400'}`}>
                  <Truck className="w-4 h-4" /> 1. Shipping Address
                </span>
                <span className="text-gray-300 hidden sm:inline">|</span>
                <span className={`flex items-center gap-1.5 ${step === 'payment' ? 'text-[#C97C5D]' : 'text-gray-400'}`}>
                  <CreditCard className="w-4 h-4" /> 2. Payment Option
                </span>
              </div>

              {/* STEP 1: SHIPPING */}
              {step === 'shipping' && (
                <form onSubmit={handleProceedToPayment} className="bg-[#FDFBF7] border border-[#3A2E26]/10 rounded-none p-4 sm:p-8 space-y-5 ">
                  <h3 className="font-serif-brand text-lg font-bold text-[#3A2E26]">Delivery Address</h3>

                  {/* Saved Address Book Selection */}
                  {availableAddresses && availableAddresses.length > 0 && (
                    <div className="space-y-2 mb-4">
                      <label className="block text-[10px] font-bold text-[#3A2E26]/70 uppercase tracking-widest">
                        Choose Delivery Target:
                      </label>
                      <select
                        value={selectedAddressId}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === 'custom') {
                            handleSelectCustomAddress();
                          } else {
                            const matched = availableAddresses.find(a => a.id === val);
                            if (matched) {
                              handleSelectAddress(matched);
                            }
                          }
                        }}
                        className="w-full px-4 py-3 rounded-none bg-white border border-[#3A2E26]/20 text-sm text-[#3A2E26] focus:outline-none focus:border-[#C97C5D] focus:ring-2 focus:ring-[#C97C5D]/10 transition-all font-medium"
                      >
                        <option value="custom">✍️ Fill Custom / New Address</option>
                        {availableAddresses.map((addr) => (
                          <option key={addr.id} value={addr.id}>
                            {addr.label} ({addr.address_line1}, {addr.city}{addr.is_default ? ' - DEFAULT' : ''})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Form fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-[#3A2E26] uppercase tracking-widest mb-1.5">Full Name *</label>
                      <input
                        type="text"
                        name="fullName"
                        required
                        placeholder="e.g. John Doe"
                        value={formData.fullName}
                        onChange={handleFormChange}
                        className="w-full px-4 py-3 rounded-none bg-white border border-[#3A2E26]/20 text-sm text-[#3A2E26] focus:outline-none focus:border-[#C97C5D] focus:ring-2 focus:ring-[#C97C5D]/10 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-[#3A2E26] uppercase tracking-widest mb-1.5">Mobile Number *</label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        placeholder="e.g. 9876543210"
                        value={formData.phone}
                        onChange={handleFormChange}
                        className="w-full px-4 py-3 rounded-none bg-white border border-[#3A2E26]/20 text-sm text-[#3A2E26] focus:outline-none focus:border-[#C97C5D] focus:ring-2 focus:ring-[#C97C5D]/10 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-[#3A2E26] uppercase tracking-widest mb-1.5">Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      required
                      placeholder="e.g. john@example.com"
                      value={formData.email}
                      onChange={handleFormChange}
                      className="w-full px-4 py-3 rounded-none bg-white border border-[#3A2E26]/20 text-sm text-[#3A2E26] focus:outline-none focus:border-[#C97C5D] focus:ring-2 focus:ring-[#C97C5D]/10 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-[#3A2E26] uppercase tracking-widest mb-1.5">Flat / House No. / Street Address *</label>
                    <input
                      type="text"
                      name="address"
                      required
                      placeholder="Street name, landmark details..."
                      value={formData.address}
                      onChange={handleFormChange}
                      className="w-full px-4 py-3 rounded-none bg-white border border-[#3A2E26]/20 text-sm text-[#3A2E26] focus:outline-none focus:border-[#C97C5D] focus:ring-2 focus:ring-[#C97C5D]/10 transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-[#3A2E26] uppercase tracking-widest mb-1.5">City *</label>
                      <input
                        type="text"
                        name="city"
                        required
                        placeholder="e.g. Surat"
                        value={formData.city}
                        onChange={handleFormChange}
                        className="w-full px-4 py-3 rounded-none bg-white border border-[#3A2E26]/20 text-sm text-[#3A2E26] focus:outline-none focus:border-[#C97C5D] focus:ring-2 focus:ring-[#C97C5D]/10 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-[#3A2E26] uppercase tracking-widest mb-1.5">Pincode *</label>
                      <input
                        type="text"
                        name="pincode"
                        required
                        placeholder="e.g. 395007"
                        value={formData.pincode}
                        onChange={handleFormChange}
                        className="w-full px-4 py-3 rounded-none bg-white border border-[#3A2E26]/20 text-sm text-[#3A2E26] focus:outline-none focus:border-[#C97C5D] focus:ring-2 focus:ring-[#C97C5D]/10 transition-all"
                      />
                    </div>
                  </div>

                  {user && (
                    <label className="flex items-center gap-2 pt-1 pb-3 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={saveToProfile}
                        onChange={(e) => setSaveToProfile(e.target.checked)}
                        className="rounded text-[#7A8B6F] focus:ring-[#7A8B6F]/40 h-4 w-4 border-[#3A2E26]/20"
                      />
                      <span className="text-xs font-bold text-[#3A2E26]/80">Save this address to my profile address book</span>
                    </label>
                  )}

                  <button
                    type="submit"
                    className="w-full h-12 bg-[#3A2E26] hover:bg-black text-white font-bold text-xs uppercase tracking-widest rounded-none transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>Continue to Payment Option</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}

              {/* STEP 2: PAYMENT METHOD */}
              {step === 'payment' && (
                <div className="bg-[#FDFBF7] border border-[#3A2E26]/10 rounded-none p-4 sm:p-8 space-y-6 ">
                  <div className="flex justify-between items-center border-b pb-3">
                    <h3 className="font-serif-brand text-lg font-bold text-[#3A2E26]">Choose Payment Option</h3>
                    <button
                      type="button"
                      onClick={() => setStep('shipping')}
                      className="text-xs font-bold text-[#C97C5D] hover:underline cursor-pointer"
                    >
                      ← Back to Shipping
                    </button>
                  </div>

                  <div className="space-y-3.5">
                    {settings?.cashfree?.active && (
                      <label className={`p-4 rounded-none border-2 flex items-center justify-between cursor-pointer transition-all ${paymentMethod === 'cashfree' ? 'border-[#C97C5D] bg-[#C97C5D]/5' : 'border-[#3A2E26]/10 bg-white'}`}>
                        <div className="flex items-center gap-3">
                          <CreditCard className="w-5 h-5 text-[#C97C5D]" />
                          <div>
                            <p className="font-bold text-sm text-[#3A2E26] flex items-center gap-2">
                              Pay via Cashfree (UPI/Card)
                              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-[#7A8B6F] text-white">5% OFF</span>
                            </p>
                            <p className="text-[10px] text-[#7A8B6F] font-semibold">Instant 5% online payment discount applied</p>
                          </div>
                        </div>
                        <input type="radio" name="payment" checked={paymentMethod === 'cashfree'} onChange={() => setPaymentMethod('cashfree')} className="text-[#C97C5D]" />
                      </label>
                    )}

                    {settings?.razorpay?.active && (
                      <label className={`p-4 rounded-none border-2 flex items-center justify-between cursor-pointer transition-all ${paymentMethod === 'razorpay' ? 'border-blue-600 bg-blue-50' : 'border-[#3A2E26]/10 bg-white'}`}>
                        <div className="flex items-center gap-3">
                          <CreditCard className="w-5 h-5 text-blue-600" />
                          <div>
                            <p className="font-bold text-sm text-[#3A2E26] flex items-center gap-2">
                              Pay via Razorpay (UPI/Card)
                              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-[#7A8B6F] text-white">5% OFF</span>
                            </p>
                            <p className="text-[10px] text-[#7A8B6F] font-semibold">Instant 5% online payment discount applied</p>
                          </div>
                        </div>
                        <input type="radio" name="payment" checked={paymentMethod === 'razorpay'} onChange={() => setPaymentMethod('razorpay')} className="text-blue-600" />
                      </label>
                    )}

                    <label className={`p-4 rounded-none border-2 flex items-center justify-between cursor-pointer transition-all ${paymentMethod === 'cod' ? 'border-[#7A8B6F] bg-[#7A8B6F]/5' : 'border-[#3A2E26]/10 bg-white'}`}>
                      <div className="flex items-center gap-3">
                        <Banknote className="w-5 h-5 text-[#7A8B6F]" />
                        <div>
                          <p className="font-bold text-sm text-[#3A2E26]">Cash On Delivery (COD)</p>
                          <p className="text-[10px] text-gray-500">Pay cash upon home delivery (No 5% online discount)</p>
                        </div>
                      </div>
                      <input type="radio" name="payment" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                    </label>
                  </div>

                  <div className="p-4 rounded-none bg-[#F5F1E8] border border-[#3A2E26]/10 text-xs space-y-1">
                    <p className="font-bold text-[#3A2E26]">Shipping Address Details:</p>
                    <p className="text-[#3A2E26]/80">{formData.fullName} ({formData.phone})</p>
                    <p className="text-[#3A2E26]/80">{formData.address}, {formData.city} - {formData.pincode}</p>
                  </div>

                  {error && (
                    <div className="p-3 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-none">
                      {error}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    className="w-full h-12 bg-[#7A8B6F] hover:bg-[#68775E] text-white font-bold text-xs uppercase tracking-widest rounded-none  transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Placing Order...</span>
                      </>
                    ) : (
                      <>
                        <span>Complete Order (₹{grandTotal})</span>
                        <ShieldCheck className="w-4.5 h-4.5" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Right Side: Order Summary Card */}
            <div className="w-full lg:w-96 shrink-0 space-y-6">
              <div className="bg-[#FDFBF7] border border-[#3A2E26]/10 rounded-none p-4 sm:p-6 space-y-5 sticky top-24">
                <h3 className="font-serif-brand text-lg font-bold text-[#3A2E26] border-b pb-3">Order Summary</h3>

                {/* Items loop */}
                <div className="space-y-4 max-h-56 overflow-y-auto pr-1">
                  {cartItems.map((item, index) => (
                    <div key={index} className="flex gap-3 items-center text-xs">
                      <img src={item.image} alt={item.title} className="w-12 h-12 rounded-lg object-cover border" />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold truncate text-[#3A2E26]">{item.title}</p>
                        <p className="text-gray-500 mt-0.5">Qty: {item.quantity} × ₹{item.packPrice}</p>
                      </div>
                      <span className="font-bold text-[#3A2E26]">₹{item.totalPrice}</span>
                    </div>
                  ))}
                </div>
                       {/* Coupon code */}
                  <div className="space-y-2 pt-2 border-t border-[#3A2E26]/10">
                    {activeCoupons && activeCoupons.length > 0 ? (
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/60 mb-1">Select Promo Offer</label>
                        <select
                          value={coupon}
                          onChange={(e) => setCoupon(e.target.value)}
                          className="w-full px-3 py-2 rounded-none bg-white border border-[#3A2E26]/20 text-xs font-semibold focus:outline-none"
                        >
                          <option value="">-- Choose Promo Offer --</option>
                          {activeCoupons.map((c) => (
                            <option key={c.code} value={c.code}>
                              {c.code} ({(c.discount * 100).toFixed(0)}% OFF) {c.description ? `- ${c.description}` : ''}
                            </option>
                          ))}
                          <option value="custom_code">Or enter custom code...</option>
                        </select>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="PROMO CODE"
                          value={coupon}
                          onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                          className="w-full px-3 py-2 rounded-none bg-white border border-[#3A2E26]/20 text-xs font-semibold uppercase tracking-wider focus:outline-none"
                        />
                      </div>
                    )}

                    {activeCoupons && activeCoupons.length > 0 && coupon === 'custom_code' && (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="ENTER CUSTOM PROMO CODE"
                          value={coupon === 'custom_code' ? '' : coupon}
                          onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                          className="w-full px-3 py-2 rounded-none bg-white border border-[#3A2E26]/20 text-xs font-semibold uppercase tracking-wider focus:outline-none"
                        />
                      </div>
                    )}

                   <div className="flex justify-end">
                     <button
                       type="button"
                       onClick={handleApplyCoupon}
                       className="px-4 py-1.5 bg-[#3A2E26] hover:bg-black text-white text-xs font-bold uppercase rounded-none transition-all cursor-pointer"
                     >
                       Apply
                     </button>
                   </div>
                 </div>
                 {couponApplied && (
                   <p className="text-xs text-[#7A8B6F] font-bold">✓ Coupon {coupon.toUpperCase()} applied! ({(discount * 100).toFixed(0)}% off)</p>
                 )}
 
                 {/* Pricing totals */}
                 <div className="space-y-2 pt-3 border-t border-[#3A2E26]/10 text-xs">
                   <div className="flex justify-between">
                     <span className="text-gray-500">Cart Subtotal:</span>
                     <span className="font-semibold">₹{rawSubtotal.toFixed(2)}</span>
                   </div>
                   {couponApplied && couponDiscountAmountNum > 0 && (
                     <div className="flex justify-between text-[#C97C5D]">
                       <span>Coupon Discount ({(discount * 100).toFixed(0)}%):</span>
                       <span>-₹{couponDiscountAmountNum.toFixed(2)}</span>
                     </div>
                   )}
                   {isOnlinePayment && onlineDiscountAmountNum > 0 && (
                     <div className="flex justify-between text-[#7A8B6F] font-semibold">
                       <span>Online Payment Discount (5%):</span>
                       <span>-₹{onlineDiscountAmountNum.toFixed(2)}</span>
                     </div>
                   )}
                   <div className="flex justify-between">
                    <span className="text-gray-500">Shipping Delivery:</span>
                    <span className="font-semibold">{shippingFee === 0 ? 'FREE' : `₹${shippingFee.toFixed(2)}`}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm pt-2 border-t border-[#3A2E26]/10 text-[#3A2E26]">
                    <span>Grand Total:</span>
                    <span>₹{grandTotal}</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

      </div>
    </div>
  );
}
