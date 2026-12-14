import React, { useState, useEffect, useRef } from 'react';
import { 
  TrendingUp, 
  ShoppingBag, 
  ShoppingCart,
  Users, 
  Search, 
  DollarSign, 
  LogOut, 
  Calendar, 
  CreditCard, 
  ArrowLeft, 
  ArrowRight,
  Mail, 
  Phone, 
  MapPin, 
  Activity, 
  Package,
  RefreshCw,
  Clock,
  ShieldCheck,
  Check,
  CheckCircle,
  Truck,
  Plus,
  Edit,
  Trash2,
  Tag,
  Percent,
  Image,
  AlertCircle,
  Eye,
  EyeOff,
  Sliders,
  MessageSquare,
  Star,
  Sparkles,
  Menu,
  Maximize2,
  Minimize2,
  Target,
  ChevronDown,
  FileText,
  FileSpreadsheet,
  RotateCcw,
  X,
  Download
} from 'lucide-react';
import { 
  getAdminStats, 
  getAdminOrders, 
  getAdminUsers,
  getProducts,
  adminCreateProduct,
  adminUpdateProduct,
  adminDeleteProduct,
  adminGetCoupons,
  adminCreateCoupon,
  adminUpdateCoupon,
  adminDeleteCoupon,
  uploadImage,
  updateSiteSettings,
  getAdminRecentUsers,
  getAdminSubscriptions,
  updateSubscriptionStatus,
  adminGetReviews,
  adminApproveReview,
  adminDeleteReview,
  adminUpdateReview,
  adminCreateReview,
  adminGetTargets,
  adminSetTarget,
  adminDeleteTarget,
  adminGetActiveCarts,
  checkDelhiveryServiceability,
  bookDelhiveryShipment,
  scheduleDelhiveryPickup,
  bulkBookDelhiveryShipment,
  bulkScheduleDelhiveryPickup,
  syncDelhiveryStatus,
  cancelDelhiveryShipment,
  deleteAdminOrder,
  adminLogOfflineSale,
  adminUpdateOfflineSale,
  adminUpdateOnlineOrder,
  adminGetManualOrders,
  adminCreateManualOrder,
  adminUpdateManualOrder,
  adminUpdateManualOrderStatus,
  adminDeleteManualOrder,
  adminGetGstReport,
  API_URL
} from '../utils/api';
import ConfirmModal from './ConfirmModal';
import { defaultTerms, defaultPrivacy, defaultShipping, defaultRefund } from '../utils/policyDefaults';
import { exportOrdersToExcel, exportOrdersToPDF, exportGstReportToExcel, exportGstReportToPDF } from '../utils/orderExport';

const AutoResizeTextarea = ({ value, onChange, placeholder, className, rows = 3, ...props }) => {
  const textareaRef = React.useRef(null);

  const adjustHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  };

  React.useEffect(() => {
    adjustHeight();
  }, [value]);

  const handleChange = (e) => {
    adjustHeight();
    if (onChange) onChange(e);
  };

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={handleChange}
      placeholder={placeholder}
      className={className}
      rows={rows}
      style={{ resize: 'none', overflowY: 'hidden' }}
      {...props}
    />
  );
};

function ImageUploader({ label, value, onChange, showNotification, isSaving, setIsSaving }) {
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    if (setIsSaving) setIsSaving(true);
    try {
      const res = await uploadImage(file);
      onChange(res.url);
      if (showNotification) {
        showNotification('Image uploaded successfully!', 'success');
      }
    } catch (err) {
      console.error(err);
      if (showNotification) {
        showNotification(err.message || 'Failed to upload image', 'error');
      }
    } finally {
      setUploading(false);
      if (setIsSaving) setIsSaving(false);
    }
  };

  const handleClear = () => {
    onChange('');
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 font-sans">
          {label}
        </label>
      )}
      
      {value ? (
        <div className="relative group rounded-2xl overflow-hidden border border-[#E6D5C3]/40 bg-[#FDFBF7] shadow-sm max-w-sm">
          {/* Image Preview */}
          <div className="w-full h-44 flex items-center justify-center p-4">
            <img 
              src={value} 
              alt="Uploaded Preview" 
              className="max-h-full max-w-full object-contain rounded-lg transition-transform duration-300 group-hover:scale-[1.02]"
              onError={(e) => { e.target.src = '/images/pack-single.png'; }}
            />
          </div>

          {/* Hover Overlay with controls */}
          <div className="absolute inset-0 bg-[#3A2E26]/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-[2px]">
            <label className="bg-white hover:bg-gray-100 text-[#3A2E26] font-bold text-xs px-4 py-2 rounded-xl flex items-center justify-center cursor-pointer shadow-md transition-all">
              Replace Image
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                disabled={uploading || isSaving}
              />
            </label>
            <button
              type="button"
              onClick={handleClear}
              className="bg-red-500 hover:bg-red-600 text-white font-bold text-xs p-2 rounded-xl shadow-md transition-all cursor-pointer"
              title="Remove Image"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* Empty / Upload Placeholder Box */
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#E6D5C3] hover:border-[#3A2E26]/50 bg-[#FDFBF7]/50 hover:bg-[#FDFBF7] transition-all p-6 rounded-2xl cursor-pointer max-w-sm text-center">
          <div className="w-10 h-10 rounded-xl bg-[#3A2E26]/5 text-[#3A2E26]/70 flex items-center justify-center mb-2">
            {uploading ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <Plus className="w-5 h-5 text-[#C97C5D]" />
            )}
          </div>
          <span className="text-xs font-bold text-[#3A2E26] block">
            {uploading ? 'Uploading image...' : 'Click to Upload Image'}
          </span>
          <span className="text-[10px] text-[#3A2E26]/50 mt-1 block">
            Supports PNG, JPG, JPEG, WEBP up to 5MB
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            disabled={uploading || isSaving}
          />
        </label>
      )}

      {/* Manual URL Edit Toggle */}
      <div>
        <button
          type="button"
          onClick={() => setShowUrlInput(!showUrlInput)}
          className="text-[10px] font-bold text-[#7A8B6F] hover:underline uppercase tracking-wider block mt-1 cursor-pointer"
        >
          {showUrlInput ? 'Hide URL field' : 'Edit Image URL manually'}
        </button>
        
        {showUrlInput && (
          <input
            type="text"
            placeholder="Paste direct image URL here..."
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full mt-2 px-4 py-2 bg-[#FDFBF7] border border-[#E6D5C3]/40 rounded-xl text-xs focus:outline-none focus:border-[#3A2E26] font-sans"
          />
        )}
      </div>
    </div>
  );
}

const cleanHtmlToPlainText = (html) => {
  if (!html) return '';
  if (!html.includes('<')) return html;
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const liElements = doc.querySelectorAll('li');
    if (liElements.length > 0) {
      return Array.from(liElements).map(el => el.textContent.trim()).join('\n');
    }
    const pElements = doc.querySelectorAll('p');
    if (pElements.length > 0) {
      return Array.from(pElements).map(el => el.textContent.trim()).join('\n');
    }
    return doc.body.textContent.trim();
  } catch (e) {
    return html.replace(/<[^>]*>/g, '').trim();
  }
};

function AdminPanel({ token, onLogout, showNotification, onViewStorefront, settings, onUpdateSettings }) {
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('hausmade_admin_active_tab') || 'overview';
  });
  const [revenueChartTimeframe, setRevenueChartTimeframe] = useState('7days');
  const [showApiToken, setShowApiToken] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState(null);
  const [stats, setStats] = useState({ total_revenue: 0, order_count: 0, customer_count: 0, average_order_value: 0 });
  const [targetsData, setTargetsData] = useState({ targets: [], comparison: [], yearly_comparison: [] });
  const [targetForm, setTargetForm] = useState({ name: '', start_date: '', end_date: '', target: '' });
  const [recentUsers, setRecentUsers] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [settingsForm, setSettingsForm] = useState({
    logo_url: '',
    product_selector_header: {
      badge: '', title: '', description: '', product_badge: '', product_title: '', weight_badge: '', rating_text: '', product_description: ''
    },
    product_selector_images: [],
    announcement: { text: '', active: true },
    hero: {
      badge: '',
      title_normal_1: '',
      title_italic: '',
      title_normal_2: '',
      description: '',
      primary_button_text: '',
      primary_button_link: '',
      secondary_button_text: '',
      secondary_button_link: '',
      rating_score: '',
      rating_subtext: '',
      rating_stars: 5,
      card_subtitle: '',
      card_title: '',
      card_badge: '',
      image_url: '',
      secondary_image_url: ''
    },
    story: {
      title: "From our kitchen counter to your daily sanctuary.",
      subtitle: "Our Heritage",
      paragraph1: "Hausmade began in the autumn of 2018 when our founder Elena could not find a commercial soap that didn’t leave her skin dry, itchy, and irritated by synthetic dyes and fake fragrances.",
      paragraph2: "We went back to ancient cold-process saponification roots: slowly combining raw organic butter, wildflower honey, and steam-distilled essential oils. Every single bar is poured by hand, cut with guitar wire, and cured for 6 full weeks to ensure a long-lasting, ultra-creamy bar.",
      image_url: "/images/founder-workshop.png",
      author_name: "Elena Vance — Master Artisan",
      author_title: "Hand-pouring batches in Vermont",
      pillars: [
        { title: "Sustainable Farming", subtitle: "Ethically sourced non-GMO herbs", icon: "Sprout" },
        { title: "Zero Chemicals", subtitle: "Free from parabens & sulfates", icon: "Sparkles" }
      ]
    },
    contact: { email: '', phone: '', address: '' },
    subscription: {
      badge: '',
      title_normal: '',
      title_highlight: '',
      description: '',
      perk1: '',
      perk2: '',
      perk3: '',
      card_badge: '',
      card_title: '',
      card_description: '',
      button_text: ''
    },
    subscription_discount_pct: 15.0,
    subscription_active: true,
    subscription_durations: [6, 12],
    subscription_quantities: [1, 2, 3, 4, 5, 6],
    subscription_frequencies: ["monthly", "every_3_months"],
    subscription_offers: [],
    social_links: { instagram: '', facebook: '', whatsapp: '', twitter: '', youtube: '' },
    cashfree: { app_id_test: '', secret_key_test: '', app_id_live: '', secret_key_live: '', mode: 'test', active: false },
    delhivery: { api_token: '', mode: 'test', active: false, warehouse_name: '', pickup_name: '', pickup_phone: '', pickup_email: '', pickup_pincode: '', pickup_state: '', pickup_city: '', pickup_address: '', gst_number: '' },
    shipping: { standard_fee: 49, free_shipping_threshold: 499 },
    login_modal: {
      image_url: '/botanical_soap.png',
      title: 'Botanical Simplicity.',
      description: 'Pure ingredients, hand-poured and slow-cured for 6 weeks. Access your VIP benefits, subscription discounts, and early releases.'
    },
    faqs: [],
    ingredients: [],
    ingredients_header: {
      badge: 'Pure & Honest',
      badge_icon: 'Leaf',
      title_normal: 'Ingredients You Can',
      title_highlight: 'Pronounce',
      description: "Every bar is crafted with intention. No fillers, no mysterious chemicals, just whole plant remedies sourced from nature's finest botanicals."
    },
    difference: {
      badge: 'The Difference',
      badge_icon: 'Sparkles',
      title_normal: 'Why Hausmade is',
      title_italic: 'Different',
      description: 'Mass-market soaps are technically synthetic detergent bars. Here is how we compare:',
      col1_title: 'Botanical Quality',
      col2_title: 'Mass-Market',
      col2_subtitle: 'Synthetic bars',
      col3_title: 'Hausmade™',
      col3_badge: 'Best Choice',
      items: [
        { feature: 'Dense Shaving Cushion Lather', commercial: false, pure: true, detail: 'Commercial foams collapse quickly; Hausmade holds dense foam' },
        { feature: 'Pure Kashmiri Kesar Infusion', commercial: false, pure: true, detail: 'Infused with real saffron strands to brighten skin tone' },
        { feature: 'Zero Synthetic Propellants', commercial: false, pure: true, detail: 'Canned foams use chemical butane gas that dries out skin' },
        { feature: '6-Week Cold Cured Puck', commercial: false, pure: true, detail: 'Hand-cured for max longevity in a shaving bowl' },
        { feature: 'Zero Plastic Packaging', commercial: false, pure: true, detail: 'Wrapped in 100% biodegradable recycled paper' }
      ],
      footer_icon: 'Leaf',
      footer_text: '100% Verified Botanical Ingredients'
    },
    trust_badges: [],
    ingredients_active: true,
    policies_terms: '',
    policies_privacy: '',
    policies_shipping: '',
    policies_refund: '',
    product_selector_header: {
      badge: "Choose Your Ritual",
      title: "Select Your Handmade Batch",
      product_badge: "LUXURY BATH ELEMENT",
      product_title: "Hausmade™ Kesar Soap",
      weight_badge: "75g Bar",
      rating_text: "4.9 ★ · 480+ Happy Glow Reviews",
      product_description: "A purely handmade cleansing bar infused with real saffron extract, camphor, and 100% coconut oil. Helps remove sun tanning, fade dark spots, and deeply nourish skin for natural daily glow care. Suitable for all skins."
    },
    product_selector_images: [
      { src: "/images/soap-hero.png", alt: "Hausmade Kesar Soap Single Box" },
      { src: "/images/founder-workshop.png", alt: "Artisan Workshop Studio" }
    ],
    product_details: {
      title: 'The Hausmade Difference',
      subtitle: 'Everything you need to know about our Kesar Soap.',
      items: [
        {
          id: 'benefits',
          title: 'Benefits',
          format: 'bullet',
          content: 'Suitable for all skin types.\nSoft touch & deep nourishment.\n100% natural botanical ingredients.\nNaturally removes sun tan and fades dark spots.\nBrightens complexion for a radiant daily glow.'
        },
        {
          id: 'ingredients',
          title: 'Ingredients',
          format: 'paragraph',
          content: 'Kesar (Saffron): Sourced directly from Kashmir, Kesar is renowned for its skin-brightening and anti-inflammatory properties.\nCamphor: Adds a cooling, soothing effect that calms irritated skin and clears pores.\n100% Coconut Oil: Creates a rich, creamy lather that cleanses deeply while locking in essential moisture.'
        },
        {
          id: 'usage',
          title: 'How to use',
          format: 'number',
          content: 'Wet your skin and rub the soap directly onto your body to create a rich lather.\nGently massage the lather into your skin in circular motions.\nRinse thoroughly with water and pat dry.'
        },
        {
          id: 'who',
          title: 'Who is it for?',
          format: 'paragraph',
          content: 'Suitable for all skin types, including dry, sensitive, or sun-damaged skin. Designed for anyone seeking a pure, chemical-free bathing experience.'
        }
      ]
    }
  });
  const [isInstaModalOpen, setIsInstaModalOpen] = useState(false);
  const [editingInstaIdx, setEditingInstaIdx] = useState(null);
  const [instaForm, setInstaForm] = useState({
    image_url: '',
    post_url: '',
    display_order: 0
  });

  const [settingsSubTab, setSettingsSubTab] = useState(() => {
    return localStorage.getItem('hausmade_admin_settings_subtab') || 'identity';
  });

  useEffect(() => {
    localStorage.setItem('hausmade_admin_settings_subtab', settingsSubTab);
    
    // Tell the preview iframe to scroll to the corresponding section
    const iframe = document.getElementById('preview-storefront-frame');
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage({
        type: 'scroll-to-section',
        section: settingsSubTab
      }, '*');
    }
  }, [settingsSubTab]);

  const [selectedOrderForShipping, setSelectedOrderForShipping] = useState(null);
  const [shippingPaymentMode, setShippingPaymentMode] = useState('COD');
  const [shippingWeight, setShippingWeight] = useState(75); // grams
  const [shippingLength, setShippingLength] = useState(15); // cm
  const [shippingWidth, setShippingWidth] = useState(15); // cm
  const [shippingHeight, setShippingHeight] = useState(10); // cm
  const [serviceabilityResult, setServiceabilityResult] = useState(null);
  const [checkingServiceability, setCheckingServiceability] = useState(false);

  // Bulk Order actions state
  const [selectedOrderIds, setSelectedOrderIds] = useState([]);
  const [isBulkShipModalOpen, setIsBulkShipModalOpen] = useState(false);
  const [isBulkPickupModalOpen, setIsBulkPickupModalOpen] = useState(false);
  const [bulkShippingWeight, setBulkShippingWeight] = useState(75);
  const [bulkShippingLength, setBulkShippingLength] = useState(15);
  const [bulkShippingWidth, setBulkShippingWidth] = useState(15);
  const [bulkShippingHeight, setBulkShippingHeight] = useState(10);

  const [previewDevice, setPreviewDevice] = useState('pc'); // 'pc', 'tablet', 'mobile'
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [customDuration, setCustomDuration] = useState('');
  const [customFreq, setCustomFreq] = useState('');

  // GST Report state
  const [gstReport, setGstReport] = useState(null);
  const [gstLoading, setGstLoading] = useState(false);
  const [gstFrom, setGstFrom] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  });
  const [gstTo, setGstTo] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });

  const handleFetchGstReport = async () => {
    if (gstFrom && gstTo && gstFrom > gstTo) {
      showNotification('From date must be before To date.', 'error');
      return;
    }
    setGstLoading(true);
    try {
      const data = await adminGetGstReport(gstFrom, gstTo, token);
      setGstReport(data);
      if (data.missing && data.missing.length > 0) {
        showNotification(`${data.missing.length} shipment(s) not returned by Delhivery; used order data for those.`, 'error');
      }
    } catch (err) {
      showNotification(err.message || 'Failed to fetch GST report', 'error');
    } finally {
      setGstLoading(false);
    }
  };

  // Manual Orders state
  const [manualOrders, setManualOrders] = useState([]);
  const [isManualOrderModalOpen, setIsManualOrderModalOpen] = useState(false);
  const [editingManualOrderId, setEditingManualOrderId] = useState(null);
  const [viewingManualOrder, setViewingManualOrder] = useState(null);
  const [manualOrderFilter, setManualOrderFilter] = useState('all');
  const [manualOrderSearch, setManualOrderSearch] = useState('');
  const [openStatusMenuId, setOpenStatusMenuId] = useState(null);
  const [manualOrderForm, setManualOrderForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    numberOfSoaps: 1,
    pricePerSoap: 299,
    totalPrice: 299,
    paymentMethod: 'Cash (Cash on Delivery / COD)',
    saleDateTime: new Date().toISOString().slice(0, 16),
    address: '',
    city: '',
    state: '',
    pincode: '',
    notes: '',
    status: 'Pending'
  });
  const [previewFullscreen, setPreviewFullscreen] = useState(false);

  useEffect(() => {
    if (settings) {
      const currentAnn = settingsForm.announcement || { text: '', active: true };
      const newAnn = settings.announcement || { text: '', active: true };
      const currentHero = settingsForm.hero || {};
      const newHero = settings.hero || {};
      const currentStory = settingsForm.story || {};
      const newStory = settings.story || {};
      const currentContact = settingsForm.contact || {};
      const newContact = settings.contact || {};
      const currentSub = settingsForm.subscription || {};
      const newSub = settings.subscription || {};
      const currentSocial = settingsForm.social_links || { instagram: '', facebook: '', whatsapp: '', twitter: '', youtube: '' };
      const newSocial = settings.social_links || { instagram: '', facebook: '', whatsapp: '', twitter: '', youtube: '' };
      const currentCashfree = settingsForm.cashfree || { app_id_test: '', secret_key_test: '', app_id_live: '', secret_key_live: '', mode: 'test', active: false };
      const newCashfree = settings.cashfree || { app_id_test: '', secret_key_test: '', app_id_live: '', secret_key_live: '', mode: 'test', active: false };
      const currentDelhivery = settingsForm.delhivery || { api_token: '', mode: 'test', active: false, pickup_name: '', pickup_phone: '', pickup_email: '', pickup_pincode: '', pickup_state: '', pickup_city: '', pickup_address: '', gst_number: '' };
      const newDelhivery = settings.delhivery || { api_token: '', mode: 'test', active: false, pickup_name: '', pickup_phone: '', pickup_email: '', pickup_pincode: '', pickup_state: '', pickup_city: '', pickup_address: '', gst_number: '' };
      const currentProductSelectorHeader = settingsForm.product_selector_header || {};
      const newProductSelectorHeader = settings.product_selector_header || {};

      const hasChanged = 
        settingsForm.logo_url !== (settings.logo_url || '') ||
        currentAnn.text !== newAnn.text ||
        currentAnn.active !== newAnn.active ||
        JSON.stringify(currentHero) !== JSON.stringify(newHero) ||
        JSON.stringify(currentStory) !== JSON.stringify(newStory) ||
        JSON.stringify(currentContact) !== JSON.stringify(newContact) ||
        JSON.stringify(currentSub) !== JSON.stringify(newSub) ||
        JSON.stringify(currentSocial) !== JSON.stringify(newSocial) ||
        JSON.stringify(currentCashfree) !== JSON.stringify(newCashfree) ||
        JSON.stringify(currentDelhivery) !== JSON.stringify(newDelhivery) ||
        JSON.stringify(currentProductSelectorHeader) !== JSON.stringify(newProductSelectorHeader) ||
        JSON.stringify(settingsForm.product_selector_images || []) !== JSON.stringify(settings.product_selector_images || []) ||
        JSON.stringify(settingsForm.product_details || {}) !== JSON.stringify(settings.product_details || {}) ||
        settingsForm.subscription_discount_pct !== (settings.subscription_discount_pct !== undefined ? settings.subscription_discount_pct : 15.0) ||
        settingsForm.subscription_active !== (settings.subscription_active !== undefined ? settings.subscription_active : true) ||
        JSON.stringify(settingsForm.subscription_durations || []) !== JSON.stringify(settings.subscription_durations || []) ||
        JSON.stringify(settingsForm.subscription_quantities || []) !== JSON.stringify(settings.subscription_quantities || []) ||
        JSON.stringify(settingsForm.subscription_frequencies || []) !== JSON.stringify(settings.subscription_frequencies || []) ||
        JSON.stringify(settingsForm.faqs || []) !== JSON.stringify(settings.faqs || []) ||
        JSON.stringify(settingsForm.ingredients || []) !== JSON.stringify(settings.ingredients || []) ||
        JSON.stringify(settingsForm.ingredients_header || {}) !== JSON.stringify(settings.ingredients_header || {}) ||
        JSON.stringify(settingsForm.difference || {}) !== JSON.stringify(settings.difference || {}) ||
        JSON.stringify(settingsForm.reviews_header || {}) !== JSON.stringify(settings.reviews_header || {}) ||
        JSON.stringify(settingsForm.faq_header || {}) !== JSON.stringify(settings.faq_header || {}) ||
        JSON.stringify(settingsForm.footer || {}) !== JSON.stringify(settings.footer || {}) ||
        JSON.stringify(settingsForm.trust_badges || []) !== JSON.stringify(settings.trust_badges || []) ||
        JSON.stringify(settingsForm.subscription_offers || []) !== JSON.stringify(settings.subscription_offers || []) ||
        settingsForm.policies_terms !== (settings.policies_terms || '') ||
        settingsForm.policies_privacy !== (settings.policies_privacy || '') ||
        settingsForm.policies_shipping !== (settings.policies_shipping || '') ||
        settingsForm.policies_refund !== (settings.policies_refund || '') ||
        JSON.stringify(settingsForm.login_modal || {}) !== JSON.stringify(settings.login_modal || {}) ||
        settingsForm.ingredients_active !== (settings.ingredients_active !== undefined ? settings.ingredients_active : true);
        
      if (hasChanged) {
        setSettingsForm({
          ...settings,
          hero: {
            badge: settings.hero?.badge || '',
            title_normal_1: settings.hero?.title_normal_1 || '',
            title_italic: settings.hero?.title_italic || '',
            title_normal_2: settings.hero?.title_normal_2 || '',
            description: settings.hero?.description || '',
            primary_button_text: settings.hero?.primary_button_text || '',
            primary_button_link: settings.hero?.primary_button_link || '',
            secondary_button_text: settings.hero?.secondary_button_text || '',
            secondary_button_link: settings.hero?.secondary_button_link || '',
            rating_score: settings.hero?.rating_score || '',
            rating_subtext: settings.hero?.rating_subtext || '',
            rating_stars: settings.hero?.rating_stars || 5,
            card_subtitle: settings.hero?.card_subtitle || '',
            card_title: settings.hero?.card_title || '',
            card_badge: settings.hero?.card_badge || '',
            image_url: settings.hero?.image_url || '',
            secondary_image_url: settings.hero?.secondary_image_url || '',
            rotating_text: settings.hero?.rotating_text || ''
          },
          story: {
            title: settings.story?.title || "From our kitchen counter to your daily sanctuary.",
            subtitle: settings.story?.subtitle || "Our Heritage",
            paragraph1: settings.story?.paragraph1 || "Hausmade began in the autumn of 2018 when our founder Elena could not find a commercial soap that didn’t leave her skin dry, itchy, and irritated by synthetic dyes and fake fragrances.",
            paragraph2: settings.story?.paragraph2 || "We went back to ancient cold-process saponification roots: slowly combining raw organic butter, wildflower honey, and steam-distilled essential oils. Every single bar is poured by hand, cut with guitar wire, and cured for 6 full weeks to ensure a long-lasting, ultra-creamy bar.",
            image_url: settings.story?.image_url || "/images/founder-workshop.png",
            author_name: settings.story?.author_name || "Elena Vance — Master Artisan",
            author_title: settings.story?.author_title || "Hand-pouring batches in Vermont",
            pillars: settings.story?.pillars && settings.story.pillars.length > 0 ? settings.story.pillars : [
              { title: "Sustainable Farming", subtitle: "Ethically sourced non-GMO herbs", icon: "Sprout" },
              { title: "Zero Chemicals", subtitle: "Free from parabens & sulfates", icon: "Sparkles" }
            ]
          },
          logo_url: settings.logo_url || '',
          subscription_discount_pct: settings.subscription_discount_pct !== undefined ? settings.subscription_discount_pct : 15.0,
          subscription_active: settings.subscription_active !== undefined ? settings.subscription_active : true,
          subscription_durations: settings.subscription_durations || [6, 12],
          subscription_quantities: settings.subscription_quantities || [1, 2, 3, 4, 5, 6],
          subscription_frequencies: settings.subscription_frequencies || ["monthly", "every_3_months"],
          subscription_offers: settings.subscription_offers || [],
          social_links: settings.social_links || { instagram: '', facebook: '', whatsapp: '', twitter: '', youtube: '' },
          cashfree: settings.cashfree || { app_id_test: '', secret_key_test: '', app_id_live: '', secret_key_live: '', mode: 'test', active: false },
          delhivery: settings.delhivery || { api_token: '', mode: 'test', active: false, warehouse_name: '', pickup_name: '', pickup_phone: '', pickup_email: '', pickup_pincode: '', pickup_state: '', pickup_city: '', pickup_address: '', gst_number: '' },
          shipping: settings.shipping || { standard_fee: 49, free_shipping_threshold: 499 },
          faqs: settings.faqs || [],
          ingredients: settings.ingredients || [],
          ingredients_header: settings.ingredients_header || {
            badge: 'Pure & Honest',
            badge_icon: 'Leaf',
            title_normal: 'Ingredients You Can',
            title_highlight: 'Pronounce',
            description: "Every bar is crafted with intention. No fillers, no mysterious chemicals, just whole plant remedies sourced from nature's finest botanicals."
          },
          difference: settings.difference || {
            badge: 'The Difference',
            badge_icon: 'Sparkles',
            title_normal: 'Why Hausmade is',
            title_italic: 'Different',
            description: 'Mass-market soaps are technically synthetic detergent bars. Here is how we compare:',
            col1_title: 'Botanical Quality',
            col2_title: 'Mass-Market',
            col2_subtitle: 'Synthetic bars',
            col3_title: 'Hausmade™',
            col3_badge: 'Best Choice',
            items: [
              { feature: 'Dense Shaving Cushion Lather', commercial: false, pure: true, detail: 'Commercial foams collapse quickly; Hausmade holds dense foam' },
              { feature: 'Pure Kashmiri Kesar Infusion', commercial: false, pure: true, detail: 'Infused with real saffron strands to brighten skin tone' },
              { feature: 'Zero Synthetic Propellants', commercial: false, pure: true, detail: 'Canned foams use chemical butane gas that dries out skin' },
              { feature: '6-Week Cold Cured Puck', commercial: false, pure: true, detail: 'Hand-cured for max longevity in a shaving bowl' },
              { feature: 'Zero Plastic Packaging', commercial: false, pure: true, detail: 'Wrapped in 100% biodegradable recycled paper' }
            ],
            footer_icon: 'Leaf',
            footer_text: '100% Verified Botanical Ingredients'
          },
          reviews_header: settings.reviews_header || {
            badge: 'Reviews',
            title: 'What Our Customers Say',
            rating_subtext: '4.9 / 5 · Verified by Google · 2,400+ reviews'
          },
          faq_header: settings.faq_header || {
            badge: 'Got Questions?',
            title: 'Frequently Asked Questions',
            description: 'Everything you need to know about our handcrafted soaps and ordering process.'
          },
          footer: settings.footer || {
            tagline: 'Reveal Your Artisanal Beauty',
            description: 'Purely handmade luxury bath elements infused with real saffron, camphor, and 100% pure coconut oil. Product of India.',
            marketing_by: 'HAUSMADE',
            social_subtext: 'Stay connected for new launches, wellness tips, and exclusive offers.',
            copyright_text: '© 2026 Hausmade. All rights reserved.'
          },
          trust_badges: settings.trust_badges || [],
          policies_terms: settings.policies_terms || defaultTerms,
          policies_privacy: settings.policies_privacy || defaultPrivacy,
          policies_shipping: settings.policies_shipping || defaultShipping,
          policies_refund: settings.policies_refund || defaultRefund,
          login_modal: settings.login_modal || {
            image_url: '/botanical_soap.png',
            title: 'Botanical Simplicity.',
            description: 'Pure ingredients, hand-poured and slow-cured for 6 weeks. Access your VIP benefits, subscription discounts, and early releases.'
          },
          ingredients_active: settings.ingredients_active !== undefined ? settings.ingredients_active : true,
          product_selector_header: settings.product_selector_header || {
            badge: "Choose Your Ritual",
            title: "Select Your Handmade Batch",
            product_badge: "LUXURY BATH ELEMENT",
            product_title: "Hausmade™ Kesar Soap",
            weight_badge: "75g Bar",
            rating_text: "4.9 ★ · 480+ Happy Glow Reviews",
            product_description: "A purely handmade cleansing bar infused with real saffron extract, camphor, and 100% coconut oil. Helps remove sun tanning, fade dark spots, and deeply nourish skin for natural daily glow care. Suitable for all skins."
          },
          product_selector_images: settings.product_selector_images || [
            { src: "/images/soap-hero.png", alt: "Hausmade Kesar Soap Single Box" },
            { src: "/images/founder-workshop.png", alt: "Artisan Workshop Studio" }
          ],
          product_details: settings.product_details ? {
            ...settings.product_details,
            items: (settings.product_details.items || []).map(item => ({
              ...item,
              content: cleanHtmlToPlainText(item.content)
            }))
          } : {
            title: 'The Hausmade Difference',
            subtitle: 'Everything you need to know about our Kesar Soap.',
            items: [
              {
                id: 'benefits',
                title: 'Benefits',
                format: 'bullet',
                content: 'Suitable for all skin types.\nSoft touch & deep nourishment.\n100% natural botanical ingredients.\nNaturally removes sun tan and fades dark spots.\nBrightens complexion for a radiant daily glow.'
              },
              {
                id: 'ingredients',
                title: 'Ingredients',
                format: 'paragraph',
                content: 'Kesar (Saffron): Sourced directly from Kashmir, Kesar is renowned for its skin-brightening and anti-inflammatory properties.\nCamphor: Adds a cooling, soothing effect that calms irritated skin and clears pores.\n100% Coconut Oil: Creates a rich, creamy lather that cleanses deeply while locking in essential moisture.'
              },
              {
                id: 'usage',
                title: 'How to use',
                format: 'number',
                content: 'Wet your skin and rub the soap directly onto your body to create a rich lather.\nGently massage the lather into your skin in circular motions.\nRinse thoroughly with water and pat dry.'
              },
              {
                id: 'who',
                title: 'Who is it for?',
                format: 'paragraph',
                content: 'Suitable for all skin types, including dry, sensitive, or sun-damaged skin. Designed for anyone seeking a pure, chemical-free bathing experience.'
              }
            ]
          }
        });
      }
    }
  }, [settings]);

  useEffect(() => {
    const isInsideIframe = window.self !== window.top;
    if (!isInsideIframe) {
      localStorage.setItem('hausmade_preview_settings', JSON.stringify(settingsForm));
      window.dispatchEvent(new Event('storage'));
      
      const iframe = document.getElementById('preview-storefront-frame');
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage({
          type: 'update-preview-settings',
          settings: settingsForm
        }, '*');
      }
    }
  }, [settingsForm]);

  useEffect(() => {
    const handlePreviewMessage = (event) => {
      if (event.data && event.data.type === 'focus-section') {
        setSettingsSubTab(event.data.section);
      }
    };
    window.addEventListener('message', handlePreviewMessage);
    return () => window.removeEventListener('message', handlePreviewMessage);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setSidebarCollapsed(true);
      } else {
        setSidebarCollapsed(false);
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [orders, setOrders] = useState([]);
  const [paginatedOrders, setPaginatedOrders] = useState([]);
  const [ordersPage, setOrdersPage] = useState(1);
  const [ordersPerPage, setOrdersPerPage] = useState(25);
  const [ordersTotal, setOrdersTotal] = useState(0);
  const [ordersTotalPages, setOrdersTotalPages] = useState(1);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [globalBasePrice, setGlobalBasePrice] = useState(299);

  // Keep globalBasePrice in sync when products are loaded
  useEffect(() => {
    const singleProd = products.find(p => p.id === 'single');
    if (singleProd) {
      setGlobalBasePrice(Math.round(singleProd.basePrice));
    }
  }, [products]);

  const handleUpdateGlobalBasePrice = async () => {
    const newBase = parseFloat(globalBasePrice);
    if (isNaN(newBase) || newBase <= 0) {
      showNotification('Please enter a valid base price', 'error');
      return;
    }
    setSaving(true);
    try {
      for (const p of products) {
        let newPrice = p.basePrice;
        if (p.id === 'single') {
          newPrice = newBase;
        } else {
          let discountPct = 0;
          if (p.savingsBadge) {
            const match = p.savingsBadge.match(/(\d+)%/);
            if (match) {
              discountPct = parseInt(match[1]) || 0;
            }
          }
          newPrice = parseFloat((newBase * p.count * (1 - discountPct / 100)).toFixed(2));
        }
        const payload = {
          ...p,
          basePrice: newPrice
        };
        await adminUpdateProduct(p.id, payload, token);
      }
      showNotification('All product prices recalculated and updated successfully!');
      fetchAdminData(true);
    } catch (err) {
      showNotification(err.message || 'Failed to update prices', 'error');
    } finally {
      setSaving(false);
    }
  };

  const [coupons, setCoupons] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewSearch, setReviewSearch] = useState('');
  const [activeCarts, setActiveCarts] = useState([]);
  const [activeCartsSearch, setActiveCartsSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    localStorage.setItem('hausmade_admin_active_tab', activeTab);
  }, [activeTab]);
  
  // Search states
  const [orderSearch, setOrderSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const [couponSearch, setCouponSearch] = useState('');
  const [subSearch, setSubSearch] = useState('');

  // Modal / Form state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // null = add new, otherwise product object
  const [productForm, setProductForm] = useState({
    id: '',
    title: '',
    count: 1,
    basePrice: 0,
    mrp: '',
    savingsBadge: '',
    popular: false,
    bestValue: false,
    defaultSelected: false,
    image: '',
    stock: 0,
    active: true
  });

  const baseSinglePrice = parseFloat(globalBasePrice) || 299;
  const currentCount = parseInt(productForm.count) || 1;
  const currentPackPrice = parseFloat(productForm.basePrice) || 0;
  const currentMrp = parseFloat(productForm.mrp) || 0;
  // Discount is measured against the Actual Price (MRP) when set, else against single-bar price x count
  const discountReferencePrice = currentMrp > 0 ? currentMrp : baseSinglePrice * currentCount;
  const calculatedDiscountPct = discountReferencePrice > 0
    ? Math.max(0, Math.round((1 - (currentPackPrice / discountReferencePrice)) * 100))
    : 0;

  // Real-time synchronization of settings changes to the storefront preview iframe
  useEffect(() => {
    const iframe = document.querySelector('iframe');
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage({
        type: 'update-preview-settings',
        settings: settingsForm
      }, '*');
    }
    localStorage.setItem('hausmade_preview_settings', JSON.stringify(settingsForm));
  }, [settingsForm]);

  // Real-time synchronization of the edited product to the storefront preview iframe
  useEffect(() => {
    if (isProductModalOpen && productForm.id) {
      // Find the product in the list or add it if new
      let updatedProducts = [...products];
      const pIdx = updatedProducts.findIndex(p => p.id === productForm.id);
      
      const draftProduct = {
        ...productForm,
        count: parseInt(productForm.count) || 1,
        basePrice: parseFloat(productForm.basePrice) || 0,
        mrp: parseFloat(productForm.mrp) || null,
        stock: parseInt(productForm.stock) || 0,
        savingsBadge: productForm.savingsBadge || null,
        active: productForm.active !== false
      };
      
      if (pIdx !== -1) {
        updatedProducts[pIdx] = { ...updatedProducts[pIdx], ...draftProduct };
      } else {
        updatedProducts.push(draftProduct);
      }
      
      // Save to localStorage and notify iframe
      localStorage.setItem('hausmade_preview_products', JSON.stringify(updatedProducts));
      window.dispatchEvent(new Event('storage'));
      
      const iframe = document.getElementById('preview-storefront-frame');
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage({
          type: 'update-preview-products',
          products: updatedProducts
        }, '*');
      }
    } else {
      // Remove preview overrides when modal is closed
      localStorage.removeItem('hausmade_preview_products');
      window.dispatchEvent(new Event('storage'));
    }
  }, [productForm, isProductModalOpen, products]);

  const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null); // null = add new, otherwise coupon object
  const [couponForm, setCouponForm] = useState({
    code: '',
    discount: 0,
    description: '',
    active: true,
    lifetime: true,
    start_date: '',
    end_date: ''
  });

  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [showReviewsHeaderCard, setShowReviewsHeaderCard] = useState(true);
  const [openPolicySection, setOpenPolicySection] = useState('terms');
  const [editingReview, setEditingReview] = useState(null);
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: '',
    productId: '',
    productTitle: '',
    userName: '',
    userEmail: '',
    approved: true
  });

  const [isOfflineSaleModalOpen, setIsOfflineSaleModalOpen] = useState(false);
  const [editingOfflineOrderId, setEditingOfflineOrderId] = useState(null);
  const [onlineOrderForm, setOnlineOrderForm] = useState(null);

  useEffect(() => {
    if (isReviewModalOpen) {
      const reviewId = editingReview ? (editingReview.id || editingReview._id) : 'new-manual';
      const reviewData = { name: reviewForm.userName, rating: reviewForm.rating, comment: reviewForm.comment };
      
      localStorage.setItem('hausmade_editing_review_id', reviewId);
      localStorage.setItem('hausmade_editing_review_data', JSON.stringify(reviewData));
      window.dispatchEvent(new Event('storage'));

      const iframe = document.getElementById('preview-storefront-frame');
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage({
          type: 'update-editing-review',
          editingReviewId: reviewId,
          editingReviewData: reviewData
        }, '*');
      }
    } else {
      localStorage.removeItem('hausmade_editing_review_id');
      localStorage.removeItem('hausmade_editing_review_data');
      window.dispatchEvent(new Event('storage'));

      const iframe = document.getElementById('preview-storefront-frame');
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage({
          type: 'update-editing-review',
          editingReviewId: null,
          editingReviewData: null
        }, '*');
      }
    }
  }, [isReviewModalOpen, reviewForm, editingReview]);
  const getLocalDateTimeString = (d = new Date()) => {
    const pad = (num) => String(num).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const [offlineSaleForm, setOfflineSaleForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    packId: '',
    quantity: 1,
    totalPrice: 0,
    paymentMethod: 'Cash',
    created_at: getLocalDateTimeString(),
    notes: '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  });
  const [orderSourceFilter, setOrderSourceFilter] = useState('all');
  const [selectedShipmentStatuses, setSelectedShipmentStatuses] = useState([]);
  const [isShipmentStatusDropdownOpen, setIsShipmentStatusDropdownOpen] = useState(false);
  const [shipmentStatusSearch, setShipmentStatusSearch] = useState('');
  const shipmentStatusDropdownRef = useRef(null);

  // Date Filter States
  const [orderDateRange, setOrderDateRange] = useState({ startDate: null, endDate: null });
  const [selectedOrderDates, setSelectedOrderDates] = useState([]);
  const [dateFilterMode, setDateFilterMode] = useState('range'); // 'range' | 'multi'
  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
  const [calendarViewDate, setCalendarViewDate] = useState(new Date());
  const [hoveredDate, setHoveredDate] = useState(null);
  const dateDropdownRef = useRef(null);

  // Export Dropdown States
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
  const exportDropdownRef = useRef(null);
  const [isManualExportDropdownOpen, setIsManualExportDropdownOpen] = useState(false);
  const manualExportDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (shipmentStatusDropdownRef.current && !shipmentStatusDropdownRef.current.contains(event.target)) {
        setIsShipmentStatusDropdownOpen(false);
      }
      if (dateDropdownRef.current && !dateDropdownRef.current.contains(event.target)) {
        setIsDateDropdownOpen(false);
      }
      if (exportDropdownRef.current && !exportDropdownRef.current.contains(event.target)) {
        setIsExportDropdownOpen(false);
      }
      if (manualExportDropdownRef.current && !manualExportDropdownRef.current.contains(event.target)) {
        setIsManualExportDropdownOpen(false);
      }
    };

    if (isShipmentStatusDropdownOpen || isDateDropdownOpen || isExportDropdownOpen || isManualExportDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isShipmentStatusDropdownOpen, isDateDropdownOpen, isExportDropdownOpen, isManualExportDropdownOpen]);

  const [statsFilter, setStatsFilter] = useState('all');

  const handleOpenOfflineSaleModal = () => {
    const singlePack = products.find(p => p.count === 1) || products[0];
    const firstProduct = singlePack?.id || 'pack-1';
    const firstPrice = singlePack?.basePrice || 299;
    setOfflineSaleForm({
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      packId: firstProduct,
      pricePerSoap: firstPrice,
      quantity: 1,
      totalPrice: firstPrice,
      paymentMethod: 'Cash',
      created_at: getLocalDateTimeString(),
      notes: '',
      address: '',
      city: '',
      state: '',
      pincode: ''
    });
    setEditingOfflineOrderId(null);
    setIsOfflineSaleModalOpen(true);
  };

  const toLocalInputDateTime = (dateVal) => {
    if (!dateVal) return getLocalDateTimeString();
    let parseStr = String(dateVal);
    if (!parseStr.endsWith('Z') && !parseStr.includes('+')) parseStr += 'Z';
    const d = new Date(parseStr);
    return isNaN(d.getTime()) ? getLocalDateTimeString() : getLocalDateTimeString(d);
  };

  const handleEditOfflineSale = (order) => {
    const addr = order.shippingAddress || {};
    const item = (order.cartItems || [])[0] || {};
    const clean = (val, placeholder) => (val && val !== placeholder ? val : '');
    const qty = parseInt(item.quantity) || 1;
    const total = parseFloat(order.grandTotal) || 0;
    const pricePerSoap = parseFloat(order.pricePerSoap) || (total > 0
      ? Math.round((total / qty) * 100) / 100
      : (parseFloat(item.unitPrice) || products.find(p => p.id === item.packId)?.basePrice || 299));
    setOfflineSaleForm({
      customerName: addr.fullName || '',
      customerPhone: addr.phone || '',
      customerEmail: addr.email || order.user_email || '',
      packId: item.packId || (products[0]?.id ?? ''),
      pricePerSoap,
      quantity: qty,
      totalPrice: total,
      paymentMethod: order.paymentMethod || 'Cash',
      created_at: toLocalInputDateTime(order.created_at),
      notes: order.notes || '',
      address: clean(addr.address, 'Offline Sale'),
      city: clean(addr.city, 'Offline'),
      state: clean(addr.state, 'Offline Store'),
      pincode: clean(addr.pincode, '000000')
    });
    setEditingOfflineOrderId(order.orderId);
    setIsOfflineSaleModalOpen(true);
  };

  const handleOfflineSaleProductChange = (packId) => {
    const prod = products.find(p => p.id === packId);
    const price = prod ? prod.basePrice : 0;
    setOfflineSaleForm(prev => ({
      ...prev,
      packId,
      totalPrice: price * prev.quantity
    }));
  };

  const handleOfflineSaleQuantityChange = (qty) => {
    const prod = products.find(p => p.id === offlineSaleForm.packId);
    const price = prod ? prod.basePrice : 0;
    setOfflineSaleForm(prev => ({
      ...prev,
      quantity: qty,
      totalPrice: price * qty
    }));
  };

  const handleEditOnlineOrder = (order) => {
    const addr = order.shippingAddress || {};
    setOnlineOrderForm({
      orderId: order.orderId,
      fullName: addr.fullName || '',
      email: addr.email || '',
      phone: addr.phone || '',
      address: addr.address || '',
      city: addr.city || '',
      state: addr.state || '',
      pincode: addr.pincode || '',
      items: (order.cartItems || []).map(item => ({ ...item, quantity: parseInt(item.quantity) || 1, packPrice: item.packPrice ?? item.unitPrice ?? '0' })),
      discountAmount: order.discountAmount ?? 0,
      shippingFee: order.shippingFee ?? 0,
      paymentMethod: order.paymentMethod || '',
      created_at: toLocalInputDateTime(order.created_at),
      notes: order.notes || ''
    });
  };

  const updateOnlineOrderItem = (idx, changes) => {
    setOnlineOrderForm(prev => {
      const items = prev.items.map((item, i) => {
        if (i !== idx) return item;
        const next = { ...item, ...changes };
        if (changes.packId !== undefined) {
          const prod = products.find(p => p.id === changes.packId);
          if (prod) {
            next.title = prod.title;
            next.count = prod.count || 1;
            next.image = prod.image || '';
            next.unitPrice = String(prod.basePrice ?? 0);
            next.packPrice = String(prod.basePrice ?? 0);
          }
        }
        next.totalPrice = String(Math.round((parseFloat(next.packPrice) || 0) * (parseInt(next.quantity) || 0) * 100) / 100);
        return next;
      });
      return { ...prev, items };
    });
  };

  const addOnlineOrderItem = () => {
    const prod = products[0];
    setOnlineOrderForm(prev => ({
      ...prev,
      items: [...prev.items, {
        packId: prod?.id || '',
        title: prod?.title || '',
        count: prod?.count || 1,
        isSubscription: false,
        frequency: null,
        unitPrice: String(prod?.basePrice ?? 0),
        packPrice: String(prod?.basePrice ?? 0),
        quantity: 1,
        totalPrice: String(prod?.basePrice ?? 0),
        image: prod?.image || ''
      }]
    }));
  };

  const onlineOrderSubtotal = onlineOrderForm
    ? Math.round(onlineOrderForm.items.reduce((sum, item) => sum + (parseFloat(item.totalPrice) || 0), 0) * 100) / 100
    : 0;
  const onlineOrderGrandTotal = onlineOrderForm
    ? Math.max(0, Math.round((onlineOrderSubtotal - (parseFloat(onlineOrderForm.discountAmount) || 0) + (parseFloat(onlineOrderForm.shippingFee) || 0)) * 100) / 100)
    : 0;

  const handleSaveOnlineOrder = async (e) => {
    e.preventDefault();
    if (!onlineOrderForm.items.length) {
      showNotification('Order must contain at least one item', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        shippingAddress: {
          fullName: onlineOrderForm.fullName,
          email: onlineOrderForm.email || null,
          phone: onlineOrderForm.phone,
          address: onlineOrderForm.address,
          city: onlineOrderForm.city,
          pincode: onlineOrderForm.pincode,
          state: onlineOrderForm.state
        },
        cartItems: onlineOrderForm.items.map(item => ({
          packId: item.packId,
          title: item.title || '',
          count: parseInt(item.count) || 1,
          isSubscription: !!item.isSubscription,
          frequency: item.frequency || null,
          unitPrice: String(item.unitPrice ?? item.packPrice ?? '0'),
          packPrice: String(item.packPrice ?? '0'),
          quantity: parseInt(item.quantity) || 1,
          totalPrice: String(item.totalPrice ?? '0'),
          image: item.image || '',
          price: item.price != null ? String(item.price) : null
        })),
        subtotal: onlineOrderSubtotal,
        discountAmount: parseFloat(onlineOrderForm.discountAmount) || 0,
        shippingFee: parseFloat(onlineOrderForm.shippingFee) || 0,
        grandTotal: onlineOrderGrandTotal,
        paymentMethod: onlineOrderForm.paymentMethod,
        created_at: onlineOrderForm.created_at ? new Date(onlineOrderForm.created_at).toISOString() : null,
        notes: onlineOrderForm.notes || null
      };
      await adminUpdateOnlineOrder(onlineOrderForm.orderId, payload, token);
      showNotification('Order updated successfully!', 'success');
      setOnlineOrderForm(null);
      fetchAdminData(true);
    } catch (err) {
      showNotification(err.message || 'Failed to update order', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveOfflineSale = async (e) => {
    e.preventDefault();
    if (!offlineSaleForm.customerName || !offlineSaleForm.customerPhone || !offlineSaleForm.packId) {
      showNotification('Please fill in customer name, phone, and select a product.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        customerName: offlineSaleForm.customerName,
        customerPhone: offlineSaleForm.customerPhone,
        customerEmail: offlineSaleForm.customerEmail || null,
        packId: offlineSaleForm.packId,
        quantity: parseInt(offlineSaleForm.quantity) || 1,
        pricePerSoap: parseFloat(offlineSaleForm.pricePerSoap) || null,
        totalPrice: parseFloat(offlineSaleForm.totalPrice) || 0,
        paymentMethod: offlineSaleForm.paymentMethod,
        created_at: offlineSaleForm.created_at ? new Date(offlineSaleForm.created_at).toISOString() : new Date().toISOString(),
        notes: offlineSaleForm.notes || null,
        address: offlineSaleForm.address || null,
        city: offlineSaleForm.city || null,
        state: offlineSaleForm.state || null,
        pincode: offlineSaleForm.pincode || null
      };
      if (editingOfflineOrderId) {
        await adminUpdateOfflineSale(editingOfflineOrderId, payload, token);
        showNotification('Offline sale updated successfully!', 'success');
      } else {
        await adminLogOfflineSale(payload, token);
        showNotification('Offline sale logged successfully!', 'success');
      }
      setIsOfflineSaleModalOpen(false);
      setEditingOfflineOrderId(null);
      fetchAdminData(true);
    } catch (err) {
      showNotification(err.message || (editingOfflineOrderId ? 'Failed to update offline sale' : 'Failed to log offline sale'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveManualOrder = async (e) => {
    e.preventDefault();
    if (!manualOrderForm.customerName || !manualOrderForm.customerPhone) {
      showNotification('Please fill in customer name and phone number.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        customerName: manualOrderForm.customerName,
        customerPhone: manualOrderForm.customerPhone,
        customerEmail: manualOrderForm.customerEmail || null,
        numberOfSoaps: parseInt(manualOrderForm.numberOfSoaps) || 1,
        pricePerSoap: parseFloat(manualOrderForm.pricePerSoap) || 0,
        totalPrice: parseFloat(manualOrderForm.totalPrice) || 0,
        paymentMethod: manualOrderForm.paymentMethod || 'Cash (Cash on Delivery / COD)',
        saleDateTime: manualOrderForm.saleDateTime ? new Date(manualOrderForm.saleDateTime).toISOString() : new Date().toISOString(),
        address: manualOrderForm.address || null,
        city: manualOrderForm.city || null,
        state: manualOrderForm.state || null,
        pincode: manualOrderForm.pincode || null,
        notes: manualOrderForm.notes || null,
        status: manualOrderForm.status || 'Pending'
      };
      if (editingManualOrderId) {
        await adminUpdateManualOrder(editingManualOrderId, payload, token);
        showNotification('Manual order updated successfully!', 'success');
        setViewingManualOrder(null);
      } else {
        await adminCreateManualOrder(payload, token);
        showNotification('Manual order added successfully!', 'success');
      }
      setIsManualOrderModalOpen(false);
      setEditingManualOrderId(null);
      setManualOrderForm({
        customerName: '',
        customerPhone: '',
        customerEmail: '',
        numberOfSoaps: 1,
        pricePerSoap: 299,
        totalPrice: 299,
        paymentMethod: 'Cash (Cash on Delivery / COD)',
        saleDateTime: new Date().toISOString().slice(0, 16),
        address: '',
        city: '',
        state: '',
        pincode: '',
        notes: '',
        status: 'Pending'
      });
      fetchAdminData(true);
    } catch (err) {
      showNotification(err.message || (editingManualOrderId ? 'Failed to update manual order' : 'Failed to create manual order'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEditManualOrder = (order) => {
    setManualOrderForm({
      customerName: order.customerName || '',
      customerPhone: order.customerPhone || '',
      customerEmail: order.customerEmail || '',
      numberOfSoaps: order.numberOfSoaps || 1,
      pricePerSoap: parseFloat(order.pricePerSoap) || (parseFloat(order.totalPrice) > 0 ? Math.round((parseFloat(order.totalPrice) / (parseInt(order.numberOfSoaps) || 1)) * 100) / 100 : 299),
      totalPrice: order.totalPrice ?? 0,
      paymentMethod: order.paymentMethod || 'COD',
      saleDateTime: toLocalInputDateTime(order.saleDateTime || order.created_at),
      address: order.address || '',
      city: order.city || '',
      state: order.state || '',
      pincode: order.pincode || '',
      notes: order.notes || '',
      status: order.status || 'Pending'
    });
    setEditingManualOrderId(order.orderId || order._id);
    setIsManualOrderModalOpen(true);
  };

  const handleUpdateManualOrderStatus = async (orderId, newStatus) => {
    let previousStatus = null;
    const matchId = (o) => o && (o.orderId === orderId || o._id === orderId || String(o.orderId) === String(orderId) || String(o._id) === String(orderId));

    // Instant optimistic UI update
    setManualOrders(prev => prev.map(o => {
      if (matchId(o)) {
        previousStatus = o.status || 'Pending';
        return { ...o, status: newStatus };
      }
      return o;
    }));

    if (viewingManualOrder && matchId(viewingManualOrder)) {
      setViewingManualOrder(prev => prev ? { ...prev, status: newStatus } : null);
    }

    try {
      await adminUpdateManualOrderStatus(orderId, newStatus, token);
      showNotification(`Order status updated to ${newStatus}`, 'success');
    } catch (err) {
      // Revert optimistic state update on failure
      if (previousStatus) {
        setManualOrders(prev => prev.map(o => {
          if (matchId(o)) {
            return { ...o, status: previousStatus };
          }
          return o;
        }));
        if (viewingManualOrder && matchId(viewingManualOrder)) {
          setViewingManualOrder(prev => prev ? { ...prev, status: previousStatus } : null);
        }
      }
      showNotification(err.message || 'Failed to update order status', 'error');
    }
  };

  const handleDeleteManualOrder = async (orderId) => {
    setConfirmConfig({
      title: 'Delete Manual Order',
      message: 'Are you sure you want to permanently delete this manual order record?',
      type: 'danger',
      onConfirm: async () => {
        setConfirmConfig(null);
        try {
          await adminDeleteManualOrder(orderId, token);
          showNotification('Manual order record deleted.', 'success');
          setManualOrders(prev => prev.filter(o => o.orderId !== orderId && o._id !== orderId));
        } catch (err) {
          showNotification(err.message || 'Failed to delete manual order', 'error');
        }
      }
    });
  };

  const buildOrderFilterParams = (extra = {}) => ({
    source: orderSourceFilter,
    search: orderSearch,
    shipmentStatuses: selectedShipmentStatuses,
    dateFrom: dateFilterMode === 'range' ? orderDateRange.startDate : undefined,
    dateTo: dateFilterMode === 'range' ? orderDateRange.endDate : undefined,
    dates: dateFilterMode === 'multi' ? selectedOrderDates : undefined,
    ...extra
  });

  const fetchPaginatedOrders = async (page = ordersPage, limit = ordersPerPage, silent = false) => {
    if (!silent) setOrdersLoading(true);
    try {
      const res = await getAdminOrders(token, buildOrderFilterParams({ page, limit }));
      if (res && Array.isArray(res.orders)) {
        setPaginatedOrders(res.orders);
        setOrdersTotal(res.total ?? res.orders.length);
        setOrdersTotalPages(res.totalPages ?? 1);
        setOrdersPage(res.page ?? page);
      } else if (Array.isArray(res)) {
        setPaginatedOrders(res);
        setOrdersTotal(res.length);
        setOrdersTotalPages(1);
      }
    } catch (err) {
      console.error('Paginated orders fetch error:', err);
    } finally {
      setOrdersLoading(false);
    }
  };

  const ordersFilterKey = JSON.stringify({
    orderSourceFilter,
    orderSearch,
    selectedShipmentStatuses,
    dateFilterMode,
    startDate: orderDateRange.startDate,
    endDate: orderDateRange.endDate,
    selectedOrderDates,
    ordersPerPage
  });
  const isInitialOrdersFilterMount = React.useRef(true);

  useEffect(() => {
    if (isInitialOrdersFilterMount.current) {
      isInitialOrdersFilterMount.current = false;
      return;
    }
    const timer = setTimeout(() => {
      fetchPaginatedOrders(1, ordersPerPage);
    }, orderSearch ? 300 : 0);
    return () => clearTimeout(timer);
  }, [ordersFilterKey]);

  const isFetchingAdminRef = useRef(false);

  const fetchAdminData = async (silent = false) => {
    if (isFetchingAdminRef.current) return;
    isFetchingAdminRef.current = true;
    if (!silent) setLoading(true);
    else setRefreshing(true);
    
    try {
      const [statsData, ordersData, pagedOrdersRes, usersData, productsData, couponsData, reviewsData, recentUsersData, subscriptionsData, targetsDataRes, activeCartsData, manualOrdersData] = await Promise.all([
        getAdminStats(token),
        getAdminOrders(token, { summaryOnly: true }),
        getAdminOrders(token, buildOrderFilterParams({ page: ordersPage, limit: ordersPerPage })),
        getAdminUsers(token),
        getProducts(),
        adminGetCoupons(token),
        adminGetReviews(token),
        getAdminRecentUsers(token),
        getAdminSubscriptions(token),
        adminGetTargets(token),
        adminGetActiveCarts(token),
        adminGetManualOrders(token).catch(() => [])
      ]);
      
      setStats(statsData);
      setOrders(Array.isArray(ordersData) ? ordersData : (ordersData?.orders || []));
      if (pagedOrdersRes && Array.isArray(pagedOrdersRes.orders)) {
        setPaginatedOrders(pagedOrdersRes.orders);
        setOrdersTotal(pagedOrdersRes.total ?? pagedOrdersRes.orders.length);
        setOrdersTotalPages(pagedOrdersRes.totalPages ?? 1);
      } else if (Array.isArray(pagedOrdersRes)) {
        setPaginatedOrders(pagedOrdersRes);
        setOrdersTotal(pagedOrdersRes.length);
        setOrdersTotalPages(1);
      }
      setCustomers(usersData);
      setProducts(productsData);
      setCoupons(couponsData);
      setReviews(reviewsData);
      setRecentUsers(recentUsersData);
      setSubscriptions(subscriptionsData);
      setTargetsData(targetsDataRes);
      setActiveCarts(activeCartsData || []);
      setManualOrders(manualOrdersData || []);

      // Only reload the storefront preview iframe when explicitly needed, never on silent background poll
      if (!silent) {
        const iframe = document.getElementById('preview-storefront-frame');
        if (iframe && iframe.contentWindow) {
          try {
            iframe.contentWindow.location.reload();
          } catch (e) {
            // Fallback if cross-origin restriction applies temporarily
            iframe.src = iframe.src;
          }
        }
      }
    } catch (err) {
      console.error("Admin data fetch error:", err);
      
      // If token expired or invalid, force logout and prevent toast loop
      if (err.message === 'Authentication required' || err.message.includes('expired')) {
        window.dispatchEvent(new Event('force-logout'));
        return;
      }
      
      if (showNotification) {
        showNotification(err.message || 'Failed to retrieve admin dashboard records', 'error');
      }
    } finally {
      isFetchingAdminRef.current = false;
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleApproveReview = async (reviewId) => {
    try {
      await adminApproveReview(reviewId, token);
      showNotification('Review approved and published to storefront!', 'success');
      setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, approved: true } : r));
    } catch (err) {
      showNotification(err.message || 'Failed to approve review', 'error');
    }
  };

  const handleDeleteReview = async (reviewId) => {
    setConfirmConfig({
      title: 'Delete Review',
      message: 'Are you sure you want to permanently delete this review?',
      type: 'danger',
      onConfirm: async () => {
        setConfirmConfig(null);
        try {
          await adminDeleteReview(reviewId, token);
          showNotification('Review deleted successfully.', 'success');
          setReviews(prev => prev.filter(r => r.id !== reviewId && r._id !== reviewId));
        } catch (err) {
          showNotification(err.message || 'Failed to delete review', 'error');
        }
      }
    });
  };

  const handleOpenEditReview = (review) => {
    setEditingReview(review);
    setReviewForm({
      rating: review.rating,
      comment: review.comment,
      productId: review.productId || '',
      productTitle: review.productTitle || '',
      userName: review.userName || '',
      userEmail: review.userEmail || '',
      approved: review.approved !== undefined ? review.approved : true
    });
    setIsReviewModalOpen(true);
  };

  const handleOpenCreateReview = () => {
    setEditingReview(null);
    const defaultProduct = products[0] || {};
    setReviewForm({
      rating: 5,
      comment: '',
      productId: defaultProduct.id || defaultProduct._id || '',
      productTitle: defaultProduct.title || '',
      userName: '',
      userEmail: '',
      approved: true
    });
    setIsReviewModalOpen(true);
  };

  const handleSaveReview = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingReview) {
        const id = editingReview.id || editingReview._id;
        await adminUpdateReview(id, {
          productId: reviewForm.productId,
          productTitle: reviewForm.productTitle,
          userName: reviewForm.userName,
          userEmail: reviewForm.userEmail,
          rating: parseInt(reviewForm.rating),
          comment: reviewForm.comment
        }, token);
        showNotification('Review updated successfully!', 'success');
        setReviews(prev => prev.map(r => (r.id === id || r._id === id) ? {
          ...r,
          productId: reviewForm.productId,
          productTitle: reviewForm.productTitle,
          userName: reviewForm.userName,
          userEmail: reviewForm.userEmail,
          rating: parseInt(reviewForm.rating),
          comment: reviewForm.comment
        } : r));
      } else {
        if (!reviewForm.productId || !reviewForm.userName || !reviewForm.userEmail || !reviewForm.comment) {
          throw new Error('Please fill in all fields');
        }
        const data = await adminCreateReview({
          productId: reviewForm.productId,
          productTitle: reviewForm.productTitle,
          userName: reviewForm.userName,
          userEmail: reviewForm.userEmail,
          rating: parseInt(reviewForm.rating),
          comment: reviewForm.comment,
          approved: reviewForm.approved
        }, token);
        showNotification('Manual review created successfully!', 'success');
        setReviews(prev => [data.review, ...prev]);
      }
      setIsReviewModalOpen(false);
    } catch (err) {
      showNotification(err.message || 'Failed to save review', 'error');
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchAdminData();
      const interval = setInterval(() => {
        fetchAdminData(true);
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [token]);

  const handleRefresh = () => {
    fetchAdminData(true);
  };

  const SHIPMENT_STATUS_OPTIONS = [
    'Unfulfilled',
    'Ready to ship',
    'Ready for pickup',
    'In transit',
    'Delivered',
    'RTO - In transit',
    'Returned to Origin',
    'Cancelled'
  ];

  const getShipmentStatus = (order) => {
    if (order.status === 'cancelled' || order.fulfillment?.status?.toLowerCase() === 'cancelled') {
      return 'Cancelled';
    }
    const rawStatus = (order.fulfillment?.status || '').toLowerCase();
    const isRtoType = (order.fulfillment?.status_type || '').toUpperCase() === 'RT';
    if (order.fulfillment?.awb && (isRtoType || rawStatus.includes('rto') || rawStatus.includes('return'))) {
      if (rawStatus.includes('delivered') || rawStatus.includes('returned')) {
        return 'Returned to Origin';
      }
      return 'RTO - In transit';
    }
    if (order.status === 'delivered' || rawStatus === 'delivered') {
      return 'Delivered';
    }
    if (!order.fulfillment || !order.fulfillment.awb) {
      return 'Unfulfilled';
    }
    if (rawStatus.includes('delivered')) {
      return 'Delivered';
    }
    if (rawStatus.includes('out for delivery') || rawStatus.includes('transit') || rawStatus.includes('dispatched') || rawStatus.includes('shipped') || rawStatus.includes('in-transit')) {
      return 'In transit';
    }
    if (order.fulfillment.pickup_scheduled || rawStatus.includes('pickup') || rawStatus.includes('scheduled')) {
      return 'Ready for pickup';
    }
    return 'Ready to ship';
  };

  // Orders coming back to us (RTO) are not sales, so they are left out of revenue
  const isReturnedOrder = (order) => {
    const st = getShipmentStatus(order);
    return st === 'RTO - In transit' || st === 'Returned to Origin';
  };

  // Helper function to extract YYYY-MM-DD from any date value
  const getYYYYMMDD = (dVal) => {
    if (!dVal) return '';
    if (typeof dVal === 'string') {
      // Plain date strings are already a calendar day
      if (/^\d{4}-\d{2}-\d{2}$/.test(dVal)) return dVal;
      // Backend timestamps are UTC (often without 'Z') — bucket them by IST day, same as formatDate
      let parseStr = dVal;
      if (!parseStr.endsWith('Z') && !parseStr.includes('+')) parseStr += 'Z';
      const utc = new Date(parseStr);
      if (!isNaN(utc.getTime())) {
        return utc.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
      }
    }
    const d = new Date(dVal);
    if (isNaN(d.getTime())) {
      return String(dVal).split('T')[0].split(' ')[0];
    }
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  // Helper function to format date as DD/MM/YYYY
  const formatDateDDMMYYYY = (dateStr) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  };

  // Helper to generate calendar days matrix
  const getCalendarDays = (year, month) => {
    const days = [];
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      const prevDay = daysInPrevMonth - i;
      const prevDate = new Date(year, month - 1, prevDay);
      days.push({
        dateStr: getYYYYMMDD(prevDate),
        dayNum: prevDay,
        isCurrentMonth: false,
        dateObj: prevDate
      });
    }

    for (let i = 1; i <= daysInMonth; i++) {
      const currDate = new Date(year, month, i);
      days.push({
        dateStr: getYYYYMMDD(currDate),
        dayNum: i,
        isCurrentMonth: true,
        dateObj: currDate
      });
    }

    const remaining = (7 - (days.length % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
      const nextDate = new Date(year, month + 1, i);
      days.push({
        dateStr: getYYYYMMDD(nextDate),
        dayNum: i,
        isCurrentMonth: false,
        dateObj: nextDate
      });
    }

    return days;
  };

  const applyPreset = (presetKey) => {
    const today = new Date();
    const todayStr = getYYYYMMDD(today);
    
    if (presetKey === 'today') {
      setOrderDateRange({ startDate: todayStr, endDate: todayStr });
      setSelectedOrderDates([todayStr]);
    } else if (presetKey === 'yesterday') {
      const yest = new Date();
      yest.setDate(today.getDate() - 1);
      const yestStr = getYYYYMMDD(yest);
      setOrderDateRange({ startDate: yestStr, endDate: yestStr });
      setSelectedOrderDates([yestStr]);
    } else if (presetKey === '7days') {
      const start = new Date();
      start.setDate(today.getDate() - 6);
      setOrderDateRange({ startDate: getYYYYMMDD(start), endDate: todayStr });
    } else if (presetKey === '30days') {
      const start = new Date();
      start.setDate(today.getDate() - 29);
      setOrderDateRange({ startDate: getYYYYMMDD(start), endDate: todayStr });
    } else if (presetKey === 'thisMonth') {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      setOrderDateRange({ startDate: getYYYYMMDD(start), endDate: todayStr });
    }
  };

  let dateFilterLabel = 'Date Filter';
  let isDateFilterActive = false;

  if (dateFilterMode === 'range') {
    if (orderDateRange.startDate && orderDateRange.endDate) {
      dateFilterLabel = `${formatDateDDMMYYYY(orderDateRange.startDate)} - ${formatDateDDMMYYYY(orderDateRange.endDate)}`;
      isDateFilterActive = true;
    } else if (orderDateRange.startDate) {
      dateFilterLabel = `From ${formatDateDDMMYYYY(orderDateRange.startDate)}`;
      isDateFilterActive = true;
    } else if (orderDateRange.endDate) {
      dateFilterLabel = `Until ${formatDateDDMMYYYY(orderDateRange.endDate)}`;
      isDateFilterActive = true;
    }
  } else if (dateFilterMode === 'multi') {
    if (selectedOrderDates.length === 1) {
      dateFilterLabel = formatDateDDMMYYYY(selectedOrderDates[0]);
      isDateFilterActive = true;
    } else if (selectedOrderDates.length > 1) {
      dateFilterLabel = `${selectedOrderDates.length} Dates Selected`;
      isDateFilterActive = true;
    }
  }

  const getStatusSortTime = (order) => {
    const toTime = (v) => {
      const t = v ? new Date(v).getTime() : NaN;
      return isNaN(t) ? null : t;
    };
    const f = order.fulfillment || {};
    const created = toTime(order.created_at) || 0;
    const shipped = toTime(f.shipped_at);
    switch (getShipmentStatus(order)) {
      case 'Unfulfilled':
        return created;
      case 'Ready to ship':
      case 'Ready for pickup':
        return shipped || created;
      case 'Cancelled':
        return toTime(order.cancelled_at) || toTime(f.cancelled_at) || created;
      default:
        return toTime(f.status_updated_at) || shipped || created;
    }
  };

  // Filter orders based on search, source, shipment status, and date
  const filteredOrders = orders.filter(order => {
    const isCancelled = order.status === 'cancelled' || order.fulfillment?.status?.toLowerCase() === 'cancelled';
    const matchesSource = 
      orderSourceFilter === 'all' || 
      (orderSourceFilter === 'online' && !order.isOffline) ||
      (orderSourceFilter === 'offline' && order.isOffline);
      
    if (!matchesSource) return false;

    // Filter by selected shipment statuses
    if (selectedShipmentStatuses.length > 0) {
      const orderShipmentStatus = getShipmentStatus(order);
      if (!selectedShipmentStatuses.includes(orderShipmentStatus)) {
        return false;
      }
    }

    // Filter by Date (Range or Multi-Select)
    if (dateFilterMode === 'range' && (orderDateRange.startDate || orderDateRange.endDate)) {
      if (!order.created_at) return false;
      const orderDateStr = getYYYYMMDD(order.created_at);
      if (orderDateRange.startDate && orderDateStr < orderDateRange.startDate) {
        return false;
      }
      if (orderDateRange.endDate && orderDateStr > orderDateRange.endDate) {
        return false;
      }
    } else if (dateFilterMode === 'multi' && selectedOrderDates.length > 0) {
      if (!order.created_at) return false;
      const orderDateStr = getYYYYMMDD(order.created_at);
      if (!selectedOrderDates.includes(orderDateStr)) {
        return false;
      }
    }

    const searchTrimmed = orderSearch.trim().toLowerCase();
    if (!searchTrimmed) return true;

    const orderIdMatch = (order.orderId || '').toLowerCase().includes(searchTrimmed);
    const nameMatch = (order.shippingAddress?.fullName || '').toLowerCase().includes(searchTrimmed);
    const emailMatch = (order.shippingAddress?.email || '').toLowerCase().includes(searchTrimmed);
    const phoneMatch = (order.shippingAddress?.phone || '').toLowerCase().includes(searchTrimmed);
    const itemMatch = (order.cartItems || []).some(item => (item.title || '').toLowerCase().includes(searchTrimmed));
    const awbMatch = (order.fulfillment?.awb || '').toLowerCase().includes(searchTrimmed);
    return orderIdMatch || nameMatch || emailMatch || phoneMatch || itemMatch || awbMatch;
  }).sort((a, b) => {
    // When a shipment status filter is active, order like Delhivery: newest first by the
    // date relevant to that stage (order date → manifest date → latest scan / cancellation)
    if (selectedShipmentStatuses.length === 0) return 0;
    return getStatusSortTime(b) - getStatusSortTime(a);
  });

  // Filter customers based on search
  const filteredCustomers = customers.filter(customer => {
    const searchLower = customerSearch.toLowerCase();
    const nameMatch = customer.name?.toLowerCase().includes(searchLower);
    const emailMatch = customer.email?.toLowerCase().includes(searchLower);
    const mobileMatch = customer.mobile?.includes(searchLower);
    return nameMatch || emailMatch || mobileMatch;
  });

  // Filter products based on search
  const filteredProducts = products.filter(prod => {
    const searchLower = productSearch.toLowerCase();
    return prod.title?.toLowerCase().includes(searchLower) || prod.id?.toLowerCase().includes(searchLower);
  });

  // Filter coupons based on search
  const filteredCoupons = coupons.filter(c => {
    const searchLower = couponSearch.toLowerCase();
    return c.code?.toLowerCase().includes(searchLower) || c.description?.toLowerCase().includes(searchLower);
  });

  const getFilteredStats = () => {
    const scopedOrders = orders.filter(order => {
      if (statsFilter === 'online' && order.isOffline) return false;
      if (statsFilter === 'offline' && !order.isOffline) return false;
      if (statsFilter === 'manual') return false;

      // Filter by Date (Range or Multi-Select)
      if (dateFilterMode === 'range' && (orderDateRange.startDate || orderDateRange.endDate)) {
        if (!order.created_at) return false;
        const orderDateStr = getYYYYMMDD(order.created_at);
        if (orderDateRange.startDate && orderDateStr < orderDateRange.startDate) return false;
        if (orderDateRange.endDate && orderDateStr > orderDateRange.endDate) return false;
      } else if (dateFilterMode === 'multi' && selectedOrderDates.length > 0) {
        if (!order.created_at) return false;
        const orderDateStr = getYYYYMMDD(order.created_at);
        if (!selectedOrderDates.includes(orderDateStr)) return false;
      }
      return true;
    });
    const filteredOrdersList = scopedOrders.filter(order => !isReturnedOrder(order));
    const returned_count = scopedOrders.length - filteredOrdersList.length;
    const rto_in_transit_count = scopedOrders.filter(order => getShipmentStatus(order) === 'RTO - In transit').length;
    const returned_to_origin_count = returned_count - rto_in_transit_count;

    // Filter Delivered Manual Orders (strictly status === 'Delivered' and matching source filter)
    const filteredDeliveredManualOrders = (manualOrders || []).filter(mo => {
      if (mo.status !== 'Delivered') return false;
      if (statsFilter === 'online' || statsFilter === 'offline') return false;

      const moDateRaw = mo.saleDateTime || mo.created_at;
      if (dateFilterMode === 'range' && (orderDateRange.startDate || orderDateRange.endDate)) {
        if (!moDateRaw) return false;
        const moDateStr = getYYYYMMDD(moDateRaw);
        if (orderDateRange.startDate && moDateStr < orderDateRange.startDate) return false;
        if (orderDateRange.endDate && moDateStr > orderDateRange.endDate) return false;
      } else if (dateFilterMode === 'multi' && selectedOrderDates.length > 0) {
        if (!moDateRaw) return false;
        const moDateStr = getYYYYMMDD(moDateRaw);
        if (!selectedOrderDates.includes(moDateStr)) return false;
      }
      return true;
    });

    const main_revenue = filteredOrdersList.reduce((sum, o) => sum + (parseFloat(o.grandTotal) || 0), 0);
    const manual_revenue = filteredDeliveredManualOrders.reduce((sum, mo) => sum + (parseFloat(mo.totalPrice) || 0), 0);
    const total_revenue = main_revenue + manual_revenue;

    const order_count = filteredOrdersList.length + filteredDeliveredManualOrders.length;
    const uniqueCustomers = new Set([
      ...filteredOrdersList.map(o => o.shippingAddress?.phone || o.shippingAddress?.email).filter(Boolean),
      ...filteredDeliveredManualOrders.map(mo => mo.customerPhone || mo.customerEmail).filter(Boolean)
    ]);
    const customer_count = uniqueCustomers.size || order_count;
    const average_order_value = order_count > 0 ? total_revenue / order_count : 0;

    return {
      total_revenue,
      order_count,
      customer_count,
      average_order_value,
      returned_count,
      rto_in_transit_count,
      returned_to_origin_count
    };
  };

  const getRevenueChartData = (tf = revenueChartTimeframe) => {
    const data = [];
    const now = new Date();
    let daysCount = 7;

    if (tf === '14days') daysCount = 14;
    else if (tf === '30days') daysCount = 30;
    else if (tf === 'thisMonth') daysCount = Math.max(now.getDate(), 1);
    else if (tf === 'filter' && orderDateRange.startDate && orderDateRange.endDate) {
      const start = new Date(orderDateRange.startDate);
      const end = new Date(orderDateRange.endDate);
      const diffTime = Math.abs(end - start);
      daysCount = Math.min(Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1, 60);
    }

    for (let i = daysCount - 1; i >= 0; i--) {
      const d = (tf === 'filter' && orderDateRange.endDate) ? new Date(orderDateRange.endDate) : new Date();
      d.setDate(d.getDate() - i);

      const dateStr = getYYYYMMDD(d);
      const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', timeZone: 'Asia/Kolkata' });

      let dayOrderCount = 0;
      let dayTotal = orders.reduce((sum, order) => {
        if (!order.created_at || isReturnedOrder(order)) return sum;
        const orderDate = getYYYYMMDD(order.created_at);
        
        const matchesFilter = 
          statsFilter === 'all' || 
          (statsFilter === 'online' && !order.isOffline) ||
          (statsFilter === 'offline' && order.isOffline);

        if (orderDate === dateStr && matchesFilter) {
          dayOrderCount++;
          return sum + (parseFloat(order.grandTotal) || 0);
        }
        return sum;
      }, 0);

      // Add Delivered Manual Orders for this date if statsFilter is 'all' or 'offline'
      if (statsFilter === 'all' || statsFilter === 'offline') {
        (manualOrders || []).forEach(mo => {
          if (mo.status !== 'Delivered') return;
          const moDateRaw = mo.saleDateTime || mo.created_at;
          if (!moDateRaw) return;
          const moDate = getYYYYMMDD(moDateRaw);
          if (moDate === dateStr) {
            dayOrderCount++;
            dayTotal += (parseFloat(mo.totalPrice) || 0);
          }
        });
      }

      data.push({ dateStr, label, value: dayTotal, orderCount: dayOrderCount });
    }
    return data;
  };

  const getProductDistributionData = () => {
    const counts = {};
    orders.forEach(o => {
      const matchesFilter = 
        statsFilter === 'all' || 
        (statsFilter === 'online' && !o.isOffline) ||
        (statsFilter === 'offline' && o.isOffline);
      if (!matchesFilter || isReturnedOrder(o)) return;

      o.cartItems?.forEach(item => {
        const title = item.title || 'Other';
        counts[title] = (counts[title] || 0) + (parseInt(item.quantity) || 0);
      });
    });

    if (statsFilter === 'all' || statsFilter === 'offline') {
      (manualOrders || []).forEach(mo => {
        if (mo.status !== 'Delivered') return;
        const qty = parseInt(mo.numberOfSoaps) || 1;
        counts['Manual Soap Orders'] = (counts['Manual Soap Orders'] || 0) + qty;
      });
    }

    return Object.entries(counts).map(([label, value]) => ({ label, value }));
  };

  // Product Event Handlers
  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProductForm({
      id: '',
      title: '',
      count: 1,
      basePrice: 0,
      mrp: '',
      savingsBadge: '',
      popular: false,
      bestValue: false,
      defaultSelected: false,
      image: '',
      stock: 100,
      active: true
    });
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (prod) => {
    setEditingProduct(prod);
    setProductForm({
      id: prod.id,
      title: prod.title,
      count: prod.count,
      basePrice: prod.basePrice,
      mrp: prod.mrp ?? '',
      savingsBadge: prod.savingsBadge || '',
      popular: prod.popular || false,
      bestValue: prod.bestValue || false,
      defaultSelected: prod.defaultSelected || false,
      image: prod.image,
      stock: prod.stock !== undefined ? prod.stock : 0,
      active: prod.active !== false
    });
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!productForm.id) {
      showNotification('Product ID is required', 'error');
      return;
    }
    if (!productForm.title) {
      showNotification('Product title is required', 'error');
      return;
    }
    if (parseFloat(productForm.basePrice) <= 0 || isNaN(parseFloat(productForm.basePrice))) {
      showNotification('Base Price must be a positive number greater than 0', 'error');
      return;
    }
    if (!productForm.image) {
      showNotification('Product image is required. Please upload or paste a URL.', 'error');
      return;
    }
    if (parseFloat(productForm.mrp) > 0 && parseFloat(productForm.mrp) < parseFloat(productForm.basePrice)) {
      showNotification('Actual Price (MRP) must be greater than or equal to Discount Price', 'error');
      return;
    }
    setSaving(true);
    try {
      const payloadCount = parseInt(productForm.count) || 1;
      const payloadBasePrice = parseFloat(productForm.basePrice) || 0;
      const payloadMrp = parseFloat(productForm.mrp) || null;
      let savingsBadge = productForm.savingsBadge || null;
      if (payloadMrp && payloadMrp > payloadBasePrice) {
        const pct = Math.round((1 - (payloadBasePrice / payloadMrp)) * 100);
        savingsBadge = pct > 0 ? `Save ${pct}%` : savingsBadge;
      } else if (payloadCount > 1 && baseSinglePrice > 0) {
        const pct = Math.max(0, Math.round((1 - (payloadBasePrice / (baseSinglePrice * payloadCount))) * 100));
        savingsBadge = pct > 0 ? `Save ${pct}%` : null;
      } else if (payloadCount === 1) {
        savingsBadge = null;
      }

      const payload = {
        ...productForm,
        count: payloadCount,
        basePrice: payloadBasePrice,
        mrp: payloadMrp,
        stock: parseInt(productForm.stock) || 0,
        savingsBadge: savingsBadge,
        active: productForm.active !== false
      };
      
      if (editingProduct) {
        await adminUpdateProduct(editingProduct.id, payload, token);
        showNotification('Product updated successfully!');
      } else {
        await adminCreateProduct(payload, token);
        showNotification('Product created successfully!');
      }
      setIsProductModalOpen(false);
      fetchAdminData(true);
    } catch (err) {
      showNotification(err.message || 'Failed to save product', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (prodId) => {
    setConfirmConfig({
      title: 'Delete Product',
      message: 'Are you sure you want to delete this product?',
      type: 'danger',
      onConfirm: async () => {
        setConfirmConfig(null);
        setSaving(true);
        try {
          await adminDeleteProduct(prodId, token);
          showNotification('Product deleted successfully!');
          fetchAdminData(true);
        } catch (err) {
          showNotification(err.message || 'Failed to delete product', 'error');
        } finally {
          setSaving(false);
        }
      }
    });
  };

  const handleToggleProductActive = async (prod) => {
    setSaving(true);
    try {
      const updatedProduct = {
        ...prod,
        active: prod.active === false ? true : false
      };
      delete updatedProduct._id;
      await adminUpdateProduct(prod.id, updatedProduct, token);
      showNotification(`Product "${prod.title}" ${updatedProduct.active ? 'activated' : 'deactivated'} successfully!`);
      fetchAdminData(true);
    } catch (err) {
      showNotification(err.message || 'Failed to toggle product status', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCheckServiceability = async (orderId) => {
    setCheckingServiceability(true);
    setServiceabilityResult(null);
    try {
      const data = await checkDelhiveryServiceability(orderId, token);
      setServiceabilityResult(data);
      if (data.serviceable) {
        showNotification('Pincode ' + data.pincode + ' is serviceable by Delhivery!', 'success');
      } else {
        showNotification('Warning: Pincode ' + data.pincode + ' is NOT serviceable!', 'error');
      }
    } catch (err) {
      showNotification(err.message || 'Failed to check pincode serviceability', 'error');
    } finally {
      setCheckingServiceability(false);
    }
  };

  const handleBookShipment = async (orderId) => {
    setSaving(true);
    try {
      const data = await bookDelhiveryShipment(orderId, {
        weight: shippingWeight,
        length: shippingLength,
        width: shippingWidth,
        height: shippingHeight,
        payment_mode: shippingPaymentMode
      }, token);
      if (data.status === 'success') {
        showNotification('Consignment successfully booked with Delhivery! AWB: ' + (data.fulfillment?.awb || 'N/A'), 'success');
        setSelectedOrderForShipping(null);
        fetchAdminData(true);
      } else {
        showNotification(data.detail || 'Shipment booking failed', 'error');
      }
    } catch (err) {
      showNotification(err.message || 'Failed to book shipment', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSchedulePickup = async (orderId) => {
    setSaving(true);
    try {
      const data = await scheduleDelhiveryPickup(orderId, token);
      if (data.status === 'success') {
        showNotification('Pickup scheduled successfully with Delhivery!', 'success');
        setOrders(prev => prev.map(o => {
          if (o.orderId === orderId || o._id === orderId) {
            return {
              ...o,
              fulfillment: {
                ...(o.fulfillment || {}),
                pickup_scheduled: true,
                status: 'Pickup Scheduled'
              }
            };
          }
          return o;
        }));
        setPaginatedOrders(prev => prev.map(o => {
          if (o.orderId === orderId || o._id === orderId) {
            return {
              ...o,
              fulfillment: {
                ...(o.fulfillment || {}),
                pickup_scheduled: true,
                status: 'Pickup Scheduled'
              }
            };
          }
          return o;
        }));
        fetchAdminData(true);
      } else {
        showNotification(data.detail || 'Failed to schedule pickup', 'error');
      }
    } catch (err) {
      showNotification(err.message || 'Failed to schedule pickup', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSelectOrder = (orderId) => {
    setSelectedOrderIds(prev => 
      prev.includes(orderId) ? prev.filter(id => id !== orderId) : [...prev, orderId]
    );
  };

  const handleSelectAllOrders = (filteredList) => {
    const allIds = filteredList.map(o => o.orderId || o._id);
    const isAllSelected = allIds.length > 0 && allIds.every(id => selectedOrderIds.includes(id));
    if (isAllSelected) {
      setSelectedOrderIds(prev => prev.filter(id => !allIds.includes(id)));
    } else {
      setSelectedOrderIds(prev => Array.from(new Set([...prev, ...allIds])));
    }
  };

  const handleBulkShipment = async () => {
    if (selectedOrderIds.length === 0) {
      showNotification('Please select at least one order to ship', 'error');
      return;
    }
    setSaving(true);
    try {
      const data = await bulkBookDelhiveryShipment(selectedOrderIds, {
        weight: bulkShippingWeight,
        length: bulkShippingLength,
        width: bulkShippingWidth,
        height: bulkShippingHeight
      }, token);
      if (data.status === 'success') {
        showNotification(data.detail || ("Bulk shipment completed! Processed: " + data.processed_count), 'success');
        setSelectedOrderIds([]);
        fetchAdminData(true);
      } else {
        showNotification(data.detail || 'Bulk shipping failed', 'error');
      }
    } catch (err) {
      showNotification(err.message || 'Failed to process bulk shipping', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleBulkPickup = async () => {
    if (selectedOrderIds.length === 0) {
      showNotification('Please select at least one order for pickup', 'error');
      return;
    }
    setSaving(true);
    try {
      const data = await bulkScheduleDelhiveryPickup(selectedOrderIds, token);
      if (data.status === 'success') {
        showNotification(data.detail || ("Bulk pickup scheduled! Processed: " + data.processed_count), 'success');
        setSelectedOrderIds([]);
        fetchAdminData(true);
      } else {
        showNotification(data.detail || 'Bulk pickup failed', 'error');
      }
    } catch (err) {
      showNotification(err.message || 'Failed to schedule bulk pickup', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePromptBulkShip = () => {
    if (selectedOrderIds.length === 0) {
      showNotification('Please select at least one order to ship', 'error');
      return;
    }
    setConfirmConfig({
      title: 'Bulk Ship Orders',
      message: "Are you sure you want to book Delhivery shipment for " + selectedOrderIds.length + " selected order(s)?",
      confirmText: 'Ship Orders',
      type: 'primary',
      onConfirm: async () => {
        setConfirmConfig(null);
        handleBulkShipment();
      }
    });
  };

  const handlePromptBulkPickup = () => {
    if (selectedOrderIds.length === 0) {
      showNotification('Please select at least one order for pickup', 'error');
      return;
    }
    setConfirmConfig({
      title: 'Bulk Schedule Pickup',
      message: "Are you sure you want to schedule Delhivery pickup for " + selectedOrderIds.length + " selected order(s)?",
      confirmText: 'Schedule Pickup',
      type: 'primary',
      onConfirm: async () => {
        setConfirmConfig(null);
        handleBulkPickup();
      }
    });
  };
  const handleSyncDelhiveryStatus = async () => {
    setSaving(true);
    try {
      const data = await syncDelhiveryStatus(token);
      if (data.status === 'success') {
        showNotification(data.message || 'Synced Delhivery status successfully!', 'success');
        fetchAdminData(true);
      } else {
        showNotification(data.detail || 'Failed to sync status', 'error');
      }
    } catch (err) {
      showNotification(err.message || 'Failed to sync status', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelShipment = async (orderId) => {
    setConfirmConfig({
      title: 'Cancel Delhivery Shipment',
      message: 'Are you sure you want to cancel the Delhivery shipment consignment and void the AWB?',
      type: 'danger',
      onConfirm: async () => {
        setConfirmConfig(null);
        setSaving(true);
        try {
          const data = await cancelDelhiveryShipment(orderId, token);
          if (data.status === 'success') {
            showNotification('Delhivery shipment successfully cancelled.', 'success');
            fetchAdminData(true);
          } else {
            showNotification(data.detail || 'Failed to cancel shipment', 'error');
          }
        } catch (err) {
          showNotification(err.message || 'Failed to cancel shipment', 'error');
        } finally {
          setSaving(false);
        }
      }
    });
  };

  const handleFetchLabel = async (awb) => {
    // Open the custom label route which handles rendering the HTML template
    window.open(`${API_URL}/api/orders/label/${encodeURIComponent(awb)}`, '_blank');
  };

  const handleDeleteOrder = async (orderId) => {
    setConfirmConfig({
      title: 'Delete Order',
      message: `Are you sure you want to permanently delete Order #${orderId}? This action cannot be undone.`,
      type: 'danger',
      onConfirm: async () => {
        setConfirmConfig(null);
        setSaving(true);
        try {
          const data = await deleteAdminOrder(orderId, token);
          showNotification(data.message || 'Order deleted successfully!', 'success');
          fetchAdminData(true);
        } catch (err) {
          showNotification(err.message || 'Failed to delete order', 'error');
        } finally {
          setSaving(false);
        }
      }
    });
  };

  const handleProductImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSaving(true);
    try {
      const res = await uploadImage(file);
      setProductForm(prev => ({ ...prev, image: res.url }));
      showNotification('Image uploaded successfully!');
    } catch (err) {
      showNotification(err.message || 'Failed to upload image', 'error');
    } finally {
      setSaving(false);
    }
  };
  const handleLogoImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSaving(true);
    try {
      const res = await uploadImage(file);
      setSettingsForm(prev => ({ ...prev, logo_url: res.url }));
      showNotification('Logo image uploaded successfully!');
    } catch (err) {
      showNotification(err.message || 'Failed to upload logo image', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Coupon Event Handlers
  const handleOpenAddCoupon = () => {
    setEditingCoupon(null);
    setCouponForm({
      code: '',
      discount: 0,
      description: '',
      active: true,
      lifetime: true,
      start_date: '',
      end_date: '',
      type: 'percentage'
    });
    setIsCouponModalOpen(true);
  };

  const handleOpenEditCoupon = (c) => {
    setEditingCoupon(c);
    setCouponForm({
      code: c.code,
      discount: c.discount * 100,
      description: c.description || '',
      active: c.active !== undefined ? c.active : true,
      lifetime: c.lifetime !== undefined ? c.lifetime : true,
      start_date: c.start_date || '',
      end_date: c.end_date || '',
      type: c.type || (c.discount === 0 ? 'free_shipping' : 'percentage')
    });
    setIsCouponModalOpen(true);
  };

  const handleSaveCoupon = async (e) => {
    e.preventDefault();
    const discountVal = couponForm.type === 'free_shipping' ? 0 : parseFloat(couponForm.discount);
    if (!couponForm.code || (couponForm.type !== 'free_shipping' && (isNaN(discountVal) || discountVal < 0 || discountVal > 100))) {
      showNotification('Please enter a valid code and discount percentage between 0 and 100 (e.g. 15 for 15%)', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...couponForm,
        discount: discountVal / 100,
        type: couponForm.type
      };
      
      if (editingCoupon) {
        await adminUpdateCoupon(editingCoupon.code, payload, token);
        showNotification('Coupon updated successfully!');
      } else {
        await adminCreateCoupon(payload, token);
        showNotification('Coupon created successfully!');
      }
      setIsCouponModalOpen(false);
      fetchAdminData(true);
    } catch (err) {
      showNotification(err.message || 'Failed to save coupon', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTarget = async (e) => {
    e.preventDefault();
    if (!targetForm.name || !targetForm.start_date || !targetForm.end_date || !targetForm.target) {
      showNotification('Please fill in all fields', 'error');
      return;
    }
    if (new Date(targetForm.start_date) > new Date(targetForm.end_date)) {
      showNotification('Start date cannot be after end date', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: targetForm.name,
        start_date: targetForm.start_date,
        end_date: targetForm.end_date,
        target: parseFloat(targetForm.target)
      };
      if (isNaN(payload.target) || payload.target <= 0) {
        throw new Error("Target value must be a positive number greater than 0");
      }
      await adminSetTarget(payload, token);
      showNotification('Sales target created successfully!', 'success');
      setTargetForm({ name: '', start_date: '', end_date: '', target: '' });
      fetchAdminData(true);
    } catch (err) {
      showNotification(err.message || 'Failed to create sales target', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTarget = async (targetId) => {
    setConfirmConfig({
      title: 'Delete Sales Target',
      message: 'Are you sure you want to permanently delete this sales target?',
      type: 'danger',
      onConfirm: async () => {
        setConfirmConfig(null);
        setSaving(true);
        try {
          await adminDeleteTarget(targetId, token);
          showNotification('Sales target deleted successfully.', 'success');
          fetchAdminData(true);
        } catch (err) {
          showNotification(err.message || 'Failed to delete sales target', 'error');
        } finally {
          setSaving(false);
        }
      }
    });
  };

  const handleDeleteCoupon = async (code) => {
    setConfirmConfig({
      title: 'Delete Coupon',
      message: `Are you sure you want to delete coupon ${code}?`,
      type: 'danger',
      onConfirm: async () => {
        setConfirmConfig(null);
        setSaving(true);
        try {
          await adminDeleteCoupon(code, token);
          showNotification('Coupon deleted successfully!');
          fetchAdminData(true);
        } catch (err) {
          showNotification(err.message || 'Failed to delete coupon', 'error');
        } finally {
          setSaving(false);
        }
      }
    });
  };

  const handleToggleCouponActive = async (couponObj) => {
    try {
      const updated = {
        ...couponObj,
        active: !couponObj.active
      };
      await adminUpdateCoupon(couponObj.code, updated, token);
      showNotification(`Coupon ${couponObj.code} ${!couponObj.active ? 'activated' : 'deactivated'} successfully!`, 'success');
      fetchAdminData(true);
    } catch (err) {
      showNotification(err.message || 'Failed to toggle status', 'error');
    }
  };

  const handleFeatureCoupon = async (couponCode) => {
    try {
      const updatedSettings = {
        ...settingsForm,
        announcement: {
          ...(settingsForm.announcement || {}),
          coupon_code: couponCode
        }
      };
      setSettingsForm(updatedSettings);
      
      // Save it directly to backend database so it updates immediately!
      await updateSiteSettings(updatedSettings, token);
      showNotification(`Coupon ${couponCode} is now featured in the banner!`, 'success');
      
      // Update preview in realtime
      localStorage.setItem('hausmade_preview_settings', JSON.stringify(updatedSettings));
      window.dispatchEvent(new Event('storage'));
      
      const iframe = document.getElementById('preview-storefront-frame');
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage({
          type: 'update-preview-settings',
          settings: updatedSettings
        }, '*');
      }
      
      // Fetch latest settings from server to keep everything in sync
      if (onUpdateSettings) {
        onUpdateSettings();
      }
    } catch (err) {
      showNotification(err.message || 'Failed to update featured coupon', 'error');
    }
  };

  const handleUpdateSubscriptionStatus = async (orderId, newStatus) => {
    setConfirmConfig({
      title: 'Update Subscription Status',
      message: `Are you sure you want to change this subscription status to ${newStatus}?`,
      type: 'warning',
      onConfirm: async () => {
        setConfirmConfig(null);
        setSaving(true);
        try {
          await updateSubscriptionStatus(orderId, newStatus, token);
          showNotification(`Subscription status updated to ${newStatus}!`);
          setSubscriptions(prev => prev.map(sub => sub.subscriptionId === orderId || sub.dbId === orderId || sub.orderId === orderId ? { ...sub, status: newStatus } : sub));
        } catch (err) {
          showNotification(err.message || 'Failed to update subscription status', 'error');
        } finally {
          setSaving(false);
        }
      }
    });
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSiteSettings(settingsForm, token);
      showNotification('Site settings updated successfully!');
      
      // Update preview in realtime only after saving is clicked and succeeds
      localStorage.setItem('hausmade_preview_settings', JSON.stringify(settingsForm));
      window.dispatchEvent(new Event('storage'));
      const iframe = document.getElementById('preview-storefront-frame');
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage({
          type: 'update-preview-settings',
          settings: settingsForm
        }, '*');
      }

      if (onUpdateSettings) {
        onUpdateSettings();
      }
    } catch (err) {
      showNotification(err.message || 'Failed to save site settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBannerSettings = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      await updateSiteSettings(settingsForm, token);
      showNotification('Coupon banner settings updated successfully!', 'success');
      
      // Update preview in realtime
      localStorage.setItem('hausmade_preview_settings', JSON.stringify(settingsForm));
      window.dispatchEvent(new Event('storage'));
      const iframe = document.getElementById('preview-storefront-frame');
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage({
          type: 'update-preview-settings',
          settings: settingsForm
        }, '*');
      }

      if (onUpdateSettings) {
        onUpdateSettings();
      }
    } catch (err) {
      showNotification(err.message || 'Failed to save banner settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (amount) => {
    const num = Number(amount) || 0;
    const digits = Number.isInteger(Math.round(num * 100) / 100) ? 0 : 2;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: digits,
      maximumFractionDigits: 2
    }).format(num);
  };

  const formatGstAmount = (amount) => new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number(amount) || 0);

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      let parseStr = dateStr;
      if (!parseStr.endsWith('Z') && !parseStr.includes('+')) {
        parseStr += 'Z';
      }
      const date = new Date(parseStr);
      if (isNaN(date.getTime())) return dateStr;
      return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Kolkata'
      });
    } catch {
      return dateStr;
    }
  };

  const formatManualOrderId = (idStr) => {
    if (!idStr) return 'OFF-000000';
    const str = String(idStr).trim();
    if (str.startsWith('OFF-')) {
      const suffix = str.replace('OFF-', '');
      if (/^\d{6}$/.test(suffix)) return str;
      const digits = suffix.replace(/\D/g, '');
      if (digits.length >= 6) return `OFF-${digits.slice(0, 6)}`;
      return `OFF-${digits.padEnd(6, '0')}`;
    }
    const cleaned = str.replace(/^MANUAL-?/i, '');
    const digitsOnly = cleaned.replace(/\D/g, '');
    if (digitsOnly.length >= 6) {
      return `OFF-${digitsOnly.slice(0, 6)}`;
    }
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) % 1000000;
    }
    return `OFF-${String(hash).padStart(6, '0')}`;
  };

  const getLocalDatetimeString = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const formatPaymentMethodShort = (methodStr) => {
    if (!methodStr) return 'COD';
    const str = String(methodStr).toLowerCase();
    if (str.includes('cod') || str.includes('cash')) return 'COD';
    if (str.includes('upi') || str.includes('qr')) return 'UPI';
    return String(methodStr).toUpperCase();
  };

  const renderStorefrontPreview = (sectionHash, isSettings = false) => {
    if (previewFullscreen) return null;
    return (
      <div className={`hidden md:block sticky top-24 self-start bg-white p-6 rounded-3xl border border-[#3A2E26]/10 shadow-sm shrink-0 transition-all duration-300 ${
        isSettings 
          ? (previewDevice === 'pc' ? 'md:w-[62%]' : 'md:w-[48%]')
          : (previewDevice === 'pc' ? 'md:w-[48%]' : 'md:w-[38%]')
      }`}>
        <div className="flex justify-between items-center border-b border-[#3A2E26]/10 pb-3 mb-4">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#3A2E26]/50">Live Storefront Preview</span>
          
          <div className="flex items-center gap-3">
            {/* Device Viewport Toggle Buttons */}
            <div className="flex bg-[#3A2E26]/5 p-0.5 rounded-lg border border-[#3A2E26]/5">
              {[
                { id: 'pc', label: 'PC' },
                { id: 'tablet', label: 'Tab' },
                { id: 'mobile', label: 'Mob' }
              ].map((device) => (
                <button
                  key={device.id}
                  type="button"
                  onClick={() => setPreviewDevice(device.id)}
                  className={`px-2.5 py-1 rounded-md text-[8px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    previewDevice === device.id
                      ? 'bg-[#3A2E26] text-white shadow-sm'
                      : 'text-[#3A2E26]/60 hover:text-[#3A2E26]'
                  }`}
                >
                  {device.label}
                </button>
              ))}
            </div>

            {/* Fullscreen Toggle Button */}
            <button
              type="button"
              onClick={() => setPreviewFullscreen(true)}
              className="p-1.5 text-[#3A2E26]/60 hover:text-[#3A2E26] hover:bg-[#3A2E26]/5 rounded-lg transition-all cursor-pointer border border-[#3A2E26]/10"
              title="Fullscreen Preview"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Dynamic Mockup Sizing Wrapper */}
        <div 
          className="border border-[#3A2E26]/10 rounded-2xl bg-white shadow-lg overflow-hidden flex flex-col h-[680px] transition-all duration-300"
          style={{
            width: previewDevice === 'pc' ? '100%' : previewDevice === 'tablet' ? '420px' : '320px',
            marginLeft: 'auto',
            marginRight: 'auto'
          }}
        >
          {/* Mock Browser Titlebar */}
          <div className="bg-[#3A2E26]/5 border-b border-[#3A2E26]/10 px-4 py-2 flex items-center justify-between">
            <div className="flex gap-1.5 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-red-400"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-400"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-green-400"></span>
            </div>
            <div className="bg-white px-6 py-0.5 rounded-lg border border-[#3A2E26]/5 text-[9px] text-gray-400 font-medium select-none font-mono tracking-wide truncate max-w-[160px]">
              {window.location.host || 'localhost:5173'}
            </div>
            <div className="w-10"></div>
          </div>
          
          {/* Real Storefront Live preview in iframe */}
          <div className="flex-1 bg-[#FDFBF7] relative">
            <iframe 
              key={sectionHash}
              src={`/?preview=true#${sectionHash}`} 
              className="w-full h-full border-none"
              title="Live Storefront Preview Frame"
              id="preview-storefront-frame"
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#3A2E26] flex flex-col font-sans">
      {/* Top Banner Navigation */}
      <header className="bg-white/80 backdrop-blur-md border-b border-[#3A2E26]/10 px-4 sm:px-6 py-3 sm:py-4 flex flex-wrap gap-4 justify-between items-center sticky top-0 z-50 shadow-sm transition-all duration-300">
        <div className="flex items-center gap-2">
          <button 
            type="button" 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1 sm:p-2 text-[#3A2E26] hover:bg-[#3A2E26]/5 rounded-xl transition-colors cursor-pointer shrink-0"
            title={sidebarCollapsed ? "Expand Navigation Menu" : "Collapse Navigation Menu"}
          >
            <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
          <div className="hidden sm:flex w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#3A2E26] to-[#5A4E46] items-center justify-center text-white shadow-md shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xs sm:text-sm font-bold tracking-tight uppercase font-sans text-[#3A2E26]">Hausmade™ Control Panel</h1>
            <p className="text-[9px] sm:text-[10px] uppercase tracking-widest text-[#7A8B6F] font-bold">Secure Operations Gateway</p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 flex-wrap justify-end">
          <button 
            onClick={handleRefresh}
            disabled={loading || refreshing}
            className="p-1.5 sm:p-2.5 text-[#3A2E26]/60 hover:text-[#3A2E26] rounded-xl hover:bg-[#3A2E26]/5 transition-all duration-200 disabled:opacity-50"
            title="Refresh statistics and data lists"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          <div className="h-6 w-[1px] bg-[#3A2E26]/10"></div>
          {onViewStorefront && (
            <button 
              onClick={onViewStorefront}
              className="hidden sm:flex items-center gap-2 px-4 py-2 bg-[#7A8B6F] hover:bg-[#68785c] text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-sm hover:shadow-md cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>View Storefront</span>
            </button>
          )}
          <button 
            onClick={onLogout}
            className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 bg-[#C97C5D] hover:bg-[#b86c4d] text-white rounded-xl font-bold text-[10px] sm:text-xs uppercase tracking-wider transition-all duration-200 shadow-sm hover:shadow-md cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Exit Admin</span>
            <span className="sm:hidden">Exit</span>
          </button>
        </div>
      </header>

      {/* Main Layout Container */}
      <div className="flex-1 flex flex-col md:flex-row relative">
        {/* Mobile Sidebar Backdrop */}
        {!sidebarCollapsed && (
          <div 
            className="fixed inset-0 bg-[#3A2E26]/40 backdrop-blur-xs z-40 md:hidden transition-all duration-300"
            onClick={() => setSidebarCollapsed(true)}
          />
        )}

        {/* Sidebar Tabs */}
        <aside className={`bg-[#FDFBF7] border-r border-[#3A2E26]/10 p-6 flex flex-col gap-2 shrink-0 transition-all duration-300 z-40
          fixed inset-y-0 left-0 w-64 shadow-2xl md:shadow-none md:relative md:translate-x-0 ${
            sidebarCollapsed ? '-translate-x-full md:w-20 md:translate-x-0 md:items-center md:px-3' : 'translate-x-0 w-64'
          }
        `}>
          {(!sidebarCollapsed || window.innerWidth >= 768) && (
            <div className="text-[10px] font-bold uppercase tracking-widest text-[#3A2E26]/40 mb-3 px-3">
              Navigation Menu
            </div>
          )}
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${
              sidebarCollapsed ? 'justify-center px-0' : ''
            } ${
              activeTab === 'overview' 
                ? 'bg-[#3A2E26] text-white shadow-lg shadow-[#3A2E26]/10 translate-x-1' 
                : 'hover:bg-[#3A2E26]/5 text-[#3A2E26]/75 hover:text-[#3A2E26]'
            }`}
            title="Overview"
          >
            <Activity className="w-4 h-4" />
            {!sidebarCollapsed && <span>Overview</span>}
          </button>
          
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${
              sidebarCollapsed ? 'justify-center px-0' : ''
            } ${
              activeTab === 'orders' 
                ? 'bg-[#3A2E26] text-white shadow-lg shadow-[#3A2E26]/10 translate-x-1' 
                : 'hover:bg-[#3A2E26]/5 text-[#3A2E26]/75 hover:text-[#3A2E26]'
            }`}
            title="Orders"
          >
            <ShoppingBag className="w-4 h-4" />
            {!sidebarCollapsed && <span>Orders</span>}
          </button>

          <button
            onClick={() => setActiveTab('manual_orders')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${
              sidebarCollapsed ? 'justify-center px-0' : ''
            } ${
              activeTab === 'manual_orders' 
                ? 'bg-[#3A2E26] text-white shadow-lg shadow-[#3A2E26]/10 translate-x-1' 
                : 'hover:bg-[#3A2E26]/5 text-[#3A2E26]/75 hover:text-[#3A2E26]'
            }`}
            title="Manual Orders"
          >
            <FileText className="w-4 h-4 text-[#C97C5D]" />
            {!sidebarCollapsed && <span>Manual Orders</span>}
          </button>

          <button
            onClick={() => setActiveTab('gst_report')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${
              sidebarCollapsed ? 'justify-center px-0' : ''
            } ${
              activeTab === 'gst_report'
                ? 'bg-[#3A2E26] text-white shadow-lg shadow-[#3A2E26]/10 translate-x-1'
                : 'hover:bg-[#3A2E26]/5 text-[#3A2E26]/75 hover:text-[#3A2E26]'
            }`}
            title="GST Report"
          >
            <Percent className="w-4 h-4" />
            {!sidebarCollapsed && <span>GST Report</span>}
          </button>

          <button
            onClick={() => setActiveTab('customers')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${
              sidebarCollapsed ? 'justify-center px-0' : ''
            } ${
              activeTab === 'customers' 
                ? 'bg-[#3A2E26] text-white shadow-lg shadow-[#3A2E26]/10 translate-x-1' 
                : 'hover:bg-[#3A2E26]/5 text-[#3A2E26]/75 hover:text-[#3A2E26]'
            }`}
            title="Customers"
          >
            <Users className="w-4 h-4" />
            {!sidebarCollapsed && <span>Customers</span>}
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${
              sidebarCollapsed ? 'justify-center px-0' : ''
            } ${
              activeTab === 'products' 
                ? 'bg-[#3A2E26] text-white shadow-lg shadow-[#3A2E26]/10 translate-x-1' 
                : 'hover:bg-[#3A2E26]/5 text-[#3A2E26]/75 hover:text-[#3A2E26]'
            }`}
            title="Products"
          >
            <Package className="w-4 h-4" />
            {!sidebarCollapsed && <span>Products</span>}
          </button>

          <button
            onClick={() => setActiveTab('coupons')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${
              sidebarCollapsed ? 'justify-center px-0' : ''
            } ${
              activeTab === 'coupons' 
                ? 'bg-[#3A2E26] text-white shadow-lg shadow-[#3A2E26]/10 translate-x-1' 
                : 'hover:bg-[#3A2E26]/5 text-[#3A2E26]/75 hover:text-[#3A2E26]'
            }`}
            title="Coupons"
          >
            <Tag className="w-4 h-4" />
            {!sidebarCollapsed && <span>Coupons</span>}
          </button>

          <button
            onClick={() => setActiveTab('subscriptions')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${
              sidebarCollapsed ? 'justify-center px-0' : ''
            } ${
              activeTab === 'subscriptions' 
                ? 'bg-[#3A2E26] text-white shadow-lg shadow-[#3A2E26]/10 translate-x-1' 
                : 'hover:bg-[#3A2E26]/5 text-[#3A2E26]/75 hover:text-[#3A2E26]'
            }`}
            title="Subscriptions"
          >
            <Clock className="w-4 h-4" />
            {!sidebarCollapsed && <span>Subscriptions</span>}
          </button>

          <button
            onClick={() => setActiveTab('cart-tracking')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${
              sidebarCollapsed ? 'justify-center px-0' : ''
            } ${
              activeTab === 'cart-tracking' 
                ? 'bg-[#3A2E26] text-white shadow-lg shadow-[#3A2E26]/10 translate-x-1' 
                : 'hover:bg-[#3A2E26]/5 text-[#3A2E26]/75 hover:text-[#3A2E26]'
            }`}
            title="Cart Tracking"
          >
            <ShoppingCart className="w-4 h-4" />
            {!sidebarCollapsed && <span>Cart Tracking</span>}
            {!sidebarCollapsed && activeCarts.length > 0 && (
              <span className="bg-[#C97C5D] text-white text-[9px] px-1.5 py-0.5 rounded-full font-bold ml-auto animate-pulse">
                {activeCarts.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('targets')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${
              sidebarCollapsed ? 'justify-center px-0' : ''
            } ${
              activeTab === 'targets' 
                ? 'bg-[#3A2E26] text-white shadow-lg shadow-[#3A2E26]/10 translate-x-1' 
                : 'hover:bg-[#3A2E26]/5 text-[#3A2E26]/75 hover:text-[#3A2E26]'
            }`}
            title="Sales Targets"
          >
            <Target className="w-4 h-4" />
            {!sidebarCollapsed && <span>Sales Targets</span>}
          </button>


          <button
            onClick={() => setActiveTab('payment_gateway')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${
              sidebarCollapsed ? 'justify-center px-0' : ''
            } ${
              activeTab === 'payment_gateway'
                ? 'bg-[#3A2E26] text-white shadow-lg shadow-[#3A2E26]/10 translate-x-1'
                : 'hover:bg-[#3A2E26]/5 text-[#3A2E26]/75 hover:text-[#3A2E26]'
            }`}
            title="Payment Gateway"
          >
            <CreditCard className="w-4 h-4" />
            {!sidebarCollapsed && <span>Payment Gateway</span>}
          </button>

          <div className="flex flex-col w-full">
            <button
              onClick={() => {
                setActiveTab('settings');
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                sidebarCollapsed ? 'justify-center px-0' : ''
              } ${
                activeTab === 'settings' 
                  ? 'bg-[#3A2E26] text-white shadow-lg shadow-[#3A2E26]/10 translate-x-1' 
                  : 'hover:bg-[#3A2E26]/5 text-[#3A2E26]/75 hover:text-[#3A2E26]'
              }`}
              title="Site Settings"
            >
              <Sliders className="w-4 h-4" />
              {!sidebarCollapsed && <span>Site Settings</span>}
            </button>
            
            {activeTab === 'settings' && !sidebarCollapsed && (
              <div className="ml-6 mt-3 flex flex-col gap-3 relative animate-fadeIn pl-2">
                {/* Timeline connector line */}
                <div className="absolute left-[18.5px] top-2 bottom-2 w-[1.5px] bg-[#3A2E26]/15" />
                
                {[
                  { id: 'identity', label: 'Identity & Banner', num: '1' },
                  { id: 'hero', label: 'Hero Section', num: '2' },
                  { id: 'product_selector', label: 'Product Selector', num: '3' },
                  { id: 'trust_badges', label: 'Trust Badges', num: '4' },
                  { id: 'story', label: 'Heritage Story', num: '5' },
                  { id: 'subscription', label: 'Subscription Sys', num: '6' },
                  { id: 'ingredients', label: 'Ingredients List', num: '7' },
                  { id: 'difference', label: 'Comparison Chart', num: '8' },
                  { id: 'faqs', label: 'FAQs Accordion', num: '9' },
                  { id: 'instagram_feed', label: 'Instagram Feed', num: '10' },
                  { id: 'contact', label: 'Footer & Socials', num: '11' },
                  { id: 'policies', label: 'Store Policies', num: '12' },
                  { id: 'delhivery', label: 'Delhivery Shipping', num: '13' },
                  { id: 'shipping', label: 'Shipping Charges', num: '14' },
                  { id: 'login_modal', label: 'Login Popup', num: '15' }
                ].map((sub) => {
                  const isActive = settingsSubTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSettingsSubTab(sub.id)}
                      className="w-full text-left flex items-center gap-3 cursor-pointer group select-none transition-all duration-200"
                    >
                      {/* Step Circle Node */}
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold font-mono transition-all duration-300 z-10 border ${
                        isActive
                          ? 'bg-[#3A2E26] text-[#FDFBF7] border-[#3A2E26] shadow-sm scale-110'
                          : 'bg-white text-[#3A2E26]/40 border-[#3A2E26]/15 group-hover:border-[#3A2E26]/40 group-hover:text-[#3A2E26]'
                      }`}>
                        {sub.num}
                      </div>

                      {/* Step Label */}
                      <span className={`text-[10px] font-bold uppercase tracking-wider transition-all duration-300 truncate ${
                        isActive
                          ? 'text-[#3A2E26] font-extrabold translate-x-0.5'
                          : 'text-[#3A2E26]/40 group-hover:text-[#3A2E26]'
                      }`}>
                        {sub.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${
              sidebarCollapsed ? 'justify-center px-0' : ''
            } ${
              activeTab === 'reviews' 
                ? 'bg-[#3A2E26] text-white shadow-lg shadow-[#3A2E26]/10 translate-x-1' 
                : 'hover:bg-[#3A2E26]/5 text-[#3A2E26]/75 hover:text-[#3A2E26]'
            }`}
            title="Reviews"
          >
            <MessageSquare className="w-4 h-4" />
            {!sidebarCollapsed && <span>Reviews</span>}
          </button>
        </aside>

        {/* Content Panel */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <RefreshCw className="w-8 h-8 text-[#3A2E26] animate-spin" />
              <p className="text-sm font-medium text-[#3A2E26]/70">Loading administration records...</p>
            </div>
          ) : (
            <>
              {/* Tab 1: Overview */}
              {activeTab === 'overview' && (
                <div className="flex flex-col gap-8">
                  {/* Title Bar */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#3A2E26]/10 pb-4">
                    <div>
                      <h2 className="text-xl font-bold tracking-tight uppercase text-[#3A2E26] font-sans">Dashboard Overview</h2>
                      <p className="text-xs text-[#3A2E26]/60">Real-time performance indicators and operational metrics</p>
                    </div>
                    {/* Log Offline Sale button and Filter Toggles */}
                    <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
                      {/* Source Filters */}
                      <div className="flex bg-[#3A2E26]/5 p-1 rounded-xl border border-[#3A2E26]/10">
                        {['all', 'online', 'offline', 'manual'].map((source) => (
                          <button
                            key={source}
                            onClick={() => setStatsFilter(source)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                              statsFilter === source
                                ? 'bg-[#3A2E26] text-white shadow-xs'
                                : 'text-[#3A2E26]/60 hover:text-[#3A2E26]'
                            }`}
                          >
                            {source === 'manual' ? 'manual order' : source}
                          </button>
                        ))}
                      </div>

                      {/* Date Filter Dropdown */}
                      <div className="relative shrink-0" ref={dateDropdownRef}>
                        <button
                          type="button"
                          onClick={() => setIsDateDropdownOpen(!isDateDropdownOpen)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                            isDateFilterActive
                              ? 'bg-[#7A8B6F]/10 text-[#7A8B6F] border-[#7A8B6F]/40 shadow-sm'
                              : 'bg-white text-[#3A2E26]/80 border-[#3A2E26]/15 hover:border-[#3A2E26]/40'
                          }`}
                        >
                          <Calendar className={`w-4 h-4 ${isDateFilterActive ? 'text-[#7A8B6F]' : 'text-[#7A8B6F]'}`} />
                          <span className="font-semibold text-[#7A8B6F]">
                            {dateFilterLabel}
                          </span>
                          {isDateFilterActive && (
                            <span
                              onClick={(e) => {
                                e.stopPropagation();
                                setOrderDateRange({ startDate: null, endDate: null });
                                setSelectedOrderDates([]);
                              }}
                              className="p-0.5 hover:bg-gray-200 rounded-full transition-colors ml-0.5"
                              title="Clear date filter"
                            >
                              <X className="w-3.5 h-3.5 text-gray-500 hover:text-gray-800" />
                            </span>
                          )}
                          <ChevronDown className={`w-3.5 h-3.5 text-gray-500 transition-transform ${isDateDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {isDateDropdownOpen && (
                          <>
                            <div 
                              className="fixed inset-0 z-40" 
                              onClick={() => setIsDateDropdownOpen(false)} 
                            />
                            <div className="absolute left-0 sm:right-0 sm:left-auto mt-2 w-80 bg-white rounded-3xl shadow-2xl border border-gray-100 z-50 p-4 flex flex-col gap-3 font-sans animate-in fade-in zoom-in-95 duration-150">
                              

                              {/* Selected Summary Badge */}
                              <div className="text-[11px] text-[#3A2E26] font-medium text-center bg-[#7A8B6F]/5 py-2 px-3 rounded-xl border border-[#7A8B6F]/15">
                                {orderDateRange.startDate && orderDateRange.endDate ? (
                                  <span className="text-[#7A8B6F] font-bold">
                                    {formatDateDDMMYYYY(orderDateRange.startDate)} &rarr; {formatDateDDMMYYYY(orderDateRange.endDate)}
                                  </span>
                                ) : orderDateRange.startDate ? (
                                  <span>Select End Date (Start: <strong className="text-[#7A8B6F]">{formatDateDDMMYYYY(orderDateRange.startDate)}</strong>)</span>
                                ) : (
                                  <span>Select Start Date & End Date</span>
                                )}
                              </div>

                              {/* Month Navigation Header */}
                              <div className="flex items-center justify-between px-1 pt-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const d = new Date(calendarViewDate);
                                    d.setMonth(d.getMonth() - 1);
                                    setCalendarViewDate(d);
                                  }}
                                  className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-600 cursor-pointer transition-colors"
                                >
                                  &lt;
                                </button>
                                <div className="font-bold text-sm text-[#3A2E26]">
                                  {calendarViewDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const d = new Date(calendarViewDate);
                                    d.setMonth(d.getMonth() + 1);
                                    setCalendarViewDate(d);
                                  }}
                                  className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-600 cursor-pointer transition-colors"
                                >
                                  &gt;
                                </button>
                              </div>

                              {/* Calendar Grid */}
                              <div>
                                <div className="grid grid-cols-7 text-center mb-1">
                                  {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
                                    <span key={day} className="text-[11px] font-semibold text-gray-400 py-1">
                                      {day}
                                    </span>
                                  ))}
                                </div>

                                <div className="grid grid-cols-7 gap-y-1 text-center">
                                  {getCalendarDays(calendarViewDate.getFullYear(), calendarViewDate.getMonth()).map((cell, idx) => {
                                    const { dateStr, dayNum, isCurrentMonth } = cell;

                                    let isStart = false;
                                    let isEnd = false;
                                    let isInRange = false;

                                    const start = orderDateRange.startDate;
                                    const end = orderDateRange.endDate;

                                    isStart = dateStr === start;
                                    isEnd = dateStr === end;

                                    if (start && end) {
                                      isInRange = dateStr >= start && dateStr <= end;
                                    } else if (start && hoveredDate) {
                                      const min = start < hoveredDate ? start : hoveredDate;
                                      const max = start < hoveredDate ? hoveredDate : start;
                                      isInRange = dateStr >= min && dateStr <= max;
                                    }

                                    const isBetween = isInRange && !isStart && !isEnd;

                                    return (
                                      <button
                                        key={idx}
                                        type="button"
                                        onMouseEnter={() => setHoveredDate(dateStr)}
                                        onMouseLeave={() => setHoveredDate(null)}
                                        onClick={() => {
                                          if (!orderDateRange.startDate || (orderDateRange.startDate && orderDateRange.endDate)) {
                                            setOrderDateRange({ startDate: dateStr, endDate: null });
                                          } else {
                                            if (dateStr < orderDateRange.startDate) {
                                              setOrderDateRange({ startDate: dateStr, endDate: null });
                                            } else {
                                              setOrderDateRange({ ...orderDateRange, endDate: dateStr });
                                            }
                                          }
                                        }}
                                        className={`relative h-8 flex items-center justify-center text-xs font-semibold cursor-pointer transition-all ${
                                          !isCurrentMonth ? 'text-gray-300' : 'text-[#3A2E26]'
                                        } ${
                                          isStart && isEnd
                                            ? 'bg-[#7A8B6F] text-white rounded-xl font-bold shadow-sm z-10'
                                            : isStart
                                            ? 'bg-[#7A8B6F] text-white rounded-l-xl font-bold shadow-sm z-10'
                                            : isEnd
                                            ? 'bg-[#7A8B6F] text-white rounded-r-xl font-bold shadow-sm z-10'
                                            : isBetween
                                            ? 'bg-[#7A8B6F]/15 text-[#3A2E26] font-bold'
                                            : 'hover:bg-gray-100 rounded-xl'
                                        }`}
                                      >
                                        {dayNum}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Footer Actions */}
                              <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-1">
                                {isDateFilterActive ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOrderDateRange({ startDate: null, endDate: null });
                                      setSelectedOrderDates([]);
                                    }}
                                    className="text-[11px] font-bold text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
                                  >
                                    Clear filter
                                  </button>
                                ) : <div />}

                                <button
                                  type="button"
                                  onClick={() => setIsDateDropdownOpen(false)}
                                  className="px-5 py-2 bg-[#3A2E26] hover:bg-[#251D18] text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer ml-auto"
                                >
                                  Done
                                </button>
                              </div>

                            </div>
                          </>
                        )}
                      </div>

                      <button
                        onClick={handleOpenOfflineSaleModal}
                        className="flex items-center gap-1.5 px-4 py-2 bg-[#7A8B6F] hover:bg-[#68785c] text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-sm cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Log Offline Sale</span>
                      </button>
                    </div>
                  </div>

                  {/* Summary Cards Grid */}
                  {(() => {
                    const filteredStats = getFilteredStats();
                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                        <div className="bg-white p-6 rounded-3xl border border-[#3A2E26]/10 shadow-sm flex items-center gap-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                          <div className="w-12 h-12 rounded-2xl bg-[#7A8B6F]/10 text-[#7A8B6F] flex items-center justify-center shrink-0">
                            <TrendingUp className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-[#3A2E26]/50 uppercase tracking-widest">Total Revenue</p>
                            <h3 className="text-xl font-bold tracking-tight text-[#3A2E26] mt-1">{formatCurrency(filteredStats.total_revenue)}</h3>
                          </div>
                        </div>

                        <div className="bg-white p-6 rounded-3xl border border-[#3A2E26]/10 shadow-sm flex items-center gap-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                          <div className="w-12 h-12 rounded-2xl bg-[#C97C5D]/10 text-[#C97C5D] flex items-center justify-center shrink-0">
                            <ShoppingBag className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-[#3A2E26]/50 uppercase tracking-widest">Orders Received</p>
                            <h3 className="text-xl font-bold tracking-tight text-[#3A2E26] mt-1">{filteredStats.order_count}</h3>
                          </div>
                        </div>

                        <div className="bg-white p-6 rounded-3xl border border-[#3A2E26]/10 shadow-sm flex items-center gap-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                          <div className="w-12 h-12 rounded-2xl bg-[#3A2E26]/5 text-[#3A2E26] flex items-center justify-center shrink-0">
                            <Users className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-[#3A2E26]/50 uppercase tracking-widest">Total Customers</p>
                            <h3 className="text-xl font-bold tracking-tight text-[#3A2E26] mt-1">{filteredStats.customer_count}</h3>
                          </div>
                        </div>

                        <div className="bg-white p-6 rounded-3xl border border-[#3A2E26]/10 shadow-sm flex items-center gap-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                            <DollarSign className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-[#3A2E26]/50 uppercase tracking-widest">Average Order Value</p>
                            <h3 className="text-xl font-bold tracking-tight text-[#3A2E26] mt-1">
                              {formatCurrency(filteredStats.average_order_value)}
                            </h3>
                          </div>
                        </div>

                        <div className="bg-white p-6 rounded-3xl border border-[#3A2E26]/10 shadow-sm flex items-center gap-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                          <div className="w-12 h-12 rounded-2xl bg-red-500/10 text-red-600 flex items-center justify-center shrink-0">
                            <RotateCcw className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-[#3A2E26]/50 uppercase tracking-widest">Returned Orders</p>
                            <h3 className="text-xl font-bold tracking-tight text-[#3A2E26] mt-1">{filteredStats.returned_count}</h3>
                            <p className="text-[10px] font-semibold text-[#3A2E26]/60 mt-0.5">
                              RTO - In transit: {filteredStats.rto_in_transit_count} · Returned: {filteredStats.returned_to_origin_count}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* SVG Charts Section */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Revenue Growth Line Chart - Enhanced 2 Columns Layout */}
                    <div className="lg:col-span-2 bg-white p-6 sm:p-7 rounded-3xl border border-[#3A2E26]/10 shadow-sm flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3A2E26]/10 pb-4 mb-5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-[#7A8B6F]/10 text-[#7A8B6F] flex items-center justify-center">
                              <TrendingUp className="w-4.5 h-4.5" />
                            </div>
                            <div>
                              <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]">
                                {revenueChartTimeframe === '7days' ? '7-Day Revenue Trend' :
                                 revenueChartTimeframe === '14days' ? '14-Day Revenue Trend' :
                                 revenueChartTimeframe === '30days' ? '30-Day Revenue Trend' :
                                 "This Month's Revenue Trend"}
                              </h3>
                              <p className="text-[10px] text-[#3A2E26]/50 font-medium">Daily income distribution for selected period</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="hidden sm:inline-block px-2.5 py-1 bg-[#7A8B6F]/10 text-[#7A8B6F] rounded-xl text-[10px] font-bold uppercase tracking-wider border border-[#7A8B6F]/20">
                              {statsFilter === 'all' ? 'All Channels' : statsFilter === 'online' ? 'Online Only' : statsFilter === 'offline' ? 'Offline Only' : 'Manual Orders'}
                            </span>
                          </div>
                        </div>

                        {(() => {
                          const revData = getRevenueChartData(revenueChartTimeframe);
                          const totalRevenue = revData.reduce((sum, d) => sum + d.value, 0);
                          const avgRevenue = totalRevenue / (revData.length || 1);
                          const peakData = revData.reduce((max, d) => (d.value > max.value ? d : max), revData[0] || { label: '', value: 0 });

                          const rawMax = Math.max(...revData.map(d => d.value), 100);
                          let niceMax = 500;
                          if (rawMax > 100000) niceMax = Math.ceil(rawMax / 40000) * 40000;
                          else if (rawMax > 20000) niceMax = Math.ceil(rawMax / 10000) * 10000;
                          else if (rawMax > 5000) niceMax = Math.ceil(rawMax / 2000) * 2000;
                          else if (rawMax > 1000) niceMax = Math.ceil(rawMax / 1000) * 1000;
                          else niceMax = Math.max(Math.ceil(rawMax / 200) * 200, 200);

                          const width = 680;
                          const height = 250;
                          const paddingLeft = 75;
                          const paddingRight = 40;
                          const paddingTop = 55;
                          const paddingBottom = 45;

                          const chartWidth = width - paddingLeft - paddingRight;
                          const chartHeight = height - paddingTop - paddingBottom;

                          const points = revData.map((d, i) => {
                            const x = paddingLeft + (i * chartWidth / (revData.length - 1 || 1));
                            const y = (height - paddingBottom) - (d.value / niceMax) * chartHeight;
                            return { x, y, value: d.value, label: d.label, dateStr: d.dateStr, orderCount: d.orderCount };
                          });

                          // Monotone Cubic Spline (Fritsch-Carlson algorithm - zero overshoot dips)
                          const getSmoothMonotonePath = (pts) => {
                            if (!pts || pts.length === 0) return '';
                            if (pts.length === 1) return `M ${pts[0].x},${pts[0].y}`;
                            if (pts.length === 2) return `M ${pts[0].x},${pts[0].y} L ${pts[1].x},${pts[1].y}`;

                            const n = pts.length;
                            const slopes = new Array(n);

                            for (let i = 0; i < n; i++) {
                              if (i === 0) {
                                slopes[0] = (pts[1].y - pts[0].y) / (pts[1].x - pts[0].x);
                              } else if (i === n - 1) {
                                slopes[n - 1] = (pts[n - 1].y - pts[n - 2].y) / (pts[n - 1].x - pts[n - 2].x);
                              } else {
                                const d1 = (pts[i].y - pts[i - 1].y) / (pts[i].x - pts[i - 1].x);
                                const d2 = (pts[i + 1].y - pts[i].y) / (pts[i + 1].x - pts[i].x);
                                if ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) {
                                  slopes[i] = 0;
                                } else {
                                  slopes[i] = (d1 + d2) / 2;
                                }
                              }
                            }

                            let path = `M ${pts[0].x},${pts[0].y}`;
                            for (let i = 0; i < n - 1; i++) {
                              const dx = pts[i + 1].x - pts[i].x;
                              const tension = 0.32;
                              const cp1x = pts[i].x + dx * tension;
                              const cp1y = pts[i].y + slopes[i] * (dx * tension);
                              const cp2x = pts[i + 1].x - dx * tension;
                              const cp2y = pts[i + 1].y - slopes[i + 1] * (dx * tension);
                              path += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${pts[i + 1].x},${pts[i + 1].y}`;
                            }
                            return path;
                          };

                          const linePath = getSmoothMonotonePath(points);
                          const areaPath = points.length > 0 
                            ? `${linePath} L ${points[points.length - 1].x},${height - paddingBottom} L ${points[0].x},${height - paddingBottom} Z`
                            : '';

                          const yTicks = [
                            { val: niceMax, y: paddingTop },
                            { val: niceMax * 0.75, y: paddingTop + chartHeight * 0.25 },
                            { val: niceMax * 0.50, y: paddingTop + chartHeight * 0.50 },
                            { val: niceMax * 0.25, y: paddingTop + chartHeight * 0.75 },
                            { val: 0, y: height - paddingBottom }
                          ];

                          const formatYLabel = (val) => {
                            if (val === 0) return '₹0';
                            if (val >= 100000) return `₹${(val / 1000).toFixed(0)}k`;
                            if (val >= 1000) return `₹${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k`;
                            return `₹${Math.round(val)}`;
                          };

                          // Determine X-axis label skip step for large date ranges
                          const labelStep = points.length > 20 ? 4 : points.length > 10 ? 2 : 1;

                          return (
                            <div className="flex flex-col gap-5">
                              {/* 3 Metric Pills */}
                              <div className="grid grid-cols-3 gap-3 p-3.5 bg-[#FDFBF7] rounded-2xl border border-[#3A2E26]/5">
                                <div className="border-r border-[#3A2E26]/10 pr-2">
                                  <span className="text-[9px] font-bold text-[#3A2E26]/50 uppercase tracking-widest block">Period Total</span>
                                  <span className="text-sm sm:text-base font-extrabold text-[#3A2E26] mt-0.5 block">{formatCurrency(totalRevenue)}</span>
                                </div>
                                <div className="border-r border-[#3A2E26]/10 pr-2 px-1">
                                  <span className="text-[9px] font-bold text-[#3A2E26]/50 uppercase tracking-widest block">Daily Avg</span>
                                  <span className="text-sm sm:text-base font-extrabold text-[#7A8B6F] mt-0.5 block">{formatCurrency(avgRevenue)}</span>
                                </div>
                                <div className="pl-1">
                                  <span className="text-[9px] font-bold text-[#3A2E26]/50 uppercase tracking-widest block">Peak Day ({peakData.label})</span>
                                  <span className="text-sm sm:text-base font-extrabold text-[#C97C5D] mt-0.5 block">{formatCurrency(peakData.value)}</span>
                                </div>
                              </div>

                              {/* SVG Chart Wrapper */}
                              <div className="relative p-3 bg-[#FDFBF7] rounded-2xl border border-[#3A2E26]/5">
                                <svg className="w-full h-auto min-h-[210px]" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet">
                                  <defs>
                                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="0%" stopColor="#7A8B6F" stopOpacity="0.4" />
                                      <stop offset="70%" stopColor="#7A8B6F" stopOpacity="0.08" />
                                      <stop offset="100%" stopColor="#7A8B6F" stopOpacity="0.0" />
                                    </linearGradient>
                                  </defs>

                                  {/* Background Vertical Hybrid Columns */}
                                  {points.map((pt, i) => {
                                    const colW = Math.min(chartWidth / (points.length * 1.6), 34);
                                    return (
                                      <rect
                                        key={`bar-${i}`}
                                        x={pt.x - colW / 2}
                                        y={pt.y}
                                        width={colW}
                                        height={height - paddingBottom - pt.y}
                                        rx="6"
                                        fill="#7A8B6F"
                                        fillOpacity="0.06"
                                        className="transition-all duration-200 hover:fill-opacity-20"
                                      />
                                    );
                                  })}

                                  {/* Grid Lines & Y-Axis Scale */}
                                  {yTicks.map((tick, i) => (
                                    <g key={i}>
                                      <line
                                        x1={paddingLeft}
                                        y1={tick.y}
                                        x2={width - paddingRight}
                                        y2={tick.y}
                                        stroke="#3A2E26"
                                        strokeOpacity={i === yTicks.length - 1 ? "0.12" : "0.06"}
                                        strokeDasharray={i === yTicks.length - 1 ? "none" : "4,4"}
                                      />
                                      <text
                                        x={paddingLeft - 12}
                                        y={tick.y + 4}
                                        textAnchor="end"
                                        className="text-[10px] font-bold fill-[#3A2E26]/50 font-sans select-none"
                                      >
                                        {formatYLabel(tick.val)}
                                      </text>
                                    </g>
                                  ))}

                                  {/* Shaded Area under spline */}
                                  {areaPath && (
                                    <path
                                      d={areaPath}
                                      fill="url(#revenueGradient)"
                                    />
                                  )}

                                  {/* Spline Path */}
                                  {linePath && (
                                    <path
                                      d={linePath}
                                      fill="none"
                                      stroke="#7A8B6F"
                                      strokeWidth="3.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  )}

                                  {/* Points, Labels & Values */}
                                  {points.map((pt, i) => {
                                    const showXLabel = i % labelStep === 0 || i === points.length - 1;

                                    return (
                                      <g key={i} className="group/node">
                                        {/* Full height column invisible hover hitbox for easy mouse interaction */}
                                        <rect
                                          x={pt.x - (chartWidth / (points.length * 2))}
                                          y={paddingTop - 10}
                                          width={chartWidth / points.length}
                                          height={chartHeight + 20}
                                          fill="transparent"
                                          className="cursor-pointer"
                                        />

                                        {/* Vertical guideline on hover */}
                                        <line
                                          x1={pt.x}
                                          y1={paddingTop}
                                          x2={pt.x}
                                          y2={height - paddingBottom}
                                          stroke="#7A8B6F"
                                          strokeWidth="1.5"
                                          strokeDasharray="3,3"
                                          className="opacity-0 group-hover/node:opacity-60 transition-opacity pointer-events-none"
                                        />

                                        {/* Simple Clean Node Dot */}
                                        <circle
                                          cx={pt.x}
                                          cy={pt.y}
                                          r="4.5"
                                          fill="#7A8B6F"
                                          stroke="#ffffff"
                                          strokeWidth="2"
                                          className="transition-all duration-200 group-hover/node:r-6.5 group-hover/node:fill-[#3A2E26] pointer-events-none"
                                        />

                                        {/* X-Axis Date Label */}
                                        {showXLabel && (
                                          <text
                                            x={pt.x}
                                            y={height - 15}
                                            textAnchor="middle"
                                            className="text-[9.5px] font-bold fill-[#3A2E26]/60 uppercase tracking-wider font-sans group-hover/node:fill-[#3A2E26] group-hover/node:font-extrabold transition-colors select-none"
                                          >
                                            {pt.label}
                                          </text>
                                        )}

                                        {/* Value Badge - ONLY SHOWN ON HOVER */}
                                        <g 
                                          transform={`translate(${pt.x}, ${Math.max(pt.y - 18, paddingTop - 12)})`} 
                                          className="opacity-0 group-hover/node:opacity-100 transition-all duration-200 pointer-events-none"
                                        >
                                          <rect
                                            x="-34"
                                            y="-14"
                                            width="68"
                                            height="20"
                                            rx="10"
                                            className="fill-[#3A2E26] stroke-[#3A2E26] shadow-md"
                                          />
                                          <text
                                            x="0"
                                            y="0"
                                            textAnchor="middle"
                                            className="text-[10px] font-extrabold font-sans fill-white select-none"
                                          >
                                            {formatCurrency(pt.value)}
                                          </text>
                                        </g>
                                      </g>
                                    );
                                  })}
                                </svg>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Right Column: Channels & Distribution Stacked */}
                    <div className="lg:col-span-1 flex flex-col gap-6">
                      {/* Sales Channels Analysis (Online vs Offline) */}
                      <div className="bg-white p-6 rounded-3xl border border-[#3A2E26]/10 shadow-sm flex flex-col justify-between">
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 border-b border-[#3A2E26]/10 pb-3 mb-4">
                            Sales Channels (Online vs Offline)
                          </h3>
                          <div className="flex flex-col gap-4 py-2">
                            {(() => {
                              const onlineOrders = orders.filter(o => !o.isOffline && !isReturnedOrder(o));
                              const offlineOrders = orders.filter(o => !!o.isOffline && !isReturnedOrder(o));

                              const onlineRev = onlineOrders.reduce((sum, o) => sum + (parseFloat(o.grandTotal) || 0), 0);
                              const offlineRev = offlineOrders.reduce((sum, o) => sum + (parseFloat(o.grandTotal) || 0), 0);
                              const totalRev = onlineRev + offlineRev || 1;

                              const onlinePct = Math.round((onlineRev / totalRev) * 100);
                              const offlinePct = Math.round((offlineRev / totalRev) * 100);

                              return (
                                <>
                                  <div className="space-y-1 px-1">
                                    <div className="flex justify-between items-center text-xs font-bold">
                                      <span className="text-[#3A2E26]/80 flex items-center gap-1.5">
                                        <span className="w-2 h-2 rounded-full bg-[#7A8B6F] inline-block"></span>
                                        Online Store
                                      </span>
                                      <span className="text-[#3A2E26]">{formatCurrency(onlineRev)} ({onlinePct}%)</span>
                                    </div>
                                    <div className="w-full bg-[#3A2E26]/5 h-2 rounded-full overflow-hidden">
                                      <div className="h-full bg-[#7A8B6F] rounded-full transition-all duration-500" style={{ width: `${onlinePct}%` }}></div>
                                    </div>
                                  </div>

                                  <div className="space-y-1 px-1">
                                    <div className="flex justify-between items-center text-xs font-bold">
                                      <span className="text-[#3A2E26]/80 flex items-center gap-1.5">
                                        <span className="w-2 h-2 rounded-full bg-[#C97C5D] inline-block"></span>
                                        Offline Orders
                                      </span>
                                      <span className="text-[#3A2E26]">{formatCurrency(offlineRev)} ({offlinePct}%)</span>
                                    </div>
                                    <div className="w-full bg-[#3A2E26]/5 h-2 rounded-full overflow-hidden">
                                      <div className="h-full bg-[#C97C5D] rounded-full transition-all duration-500" style={{ width: `${offlinePct}%` }}></div>
                                    </div>
                                  </div>

                                  <div className="pt-2 mt-2 border-t border-[#3A2E26]/10 flex justify-between items-center text-[9px] font-bold uppercase tracking-wider text-[#3A2E26]/50">
                                    <div>
                                      <span>Online: </span>
                                      <span className="text-[#3A2E26]">{onlineOrders.length} orders</span>
                                    </div>
                                    <div>
                                      <span>Offline: </span>
                                      <span className="text-[#3A2E26]">{offlineOrders.length} orders</span>
                                    </div>
                                  </div>
                                </>
                              );
                            })()}
                          </div>
                        </div>
                      </div>

                      {/* Product Distribution Chart */}
                      <div className="bg-white p-6 rounded-3xl border border-[#3A2E26]/10 shadow-sm">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 border-b border-[#3A2E26]/10 pb-3 mb-4">
                          Sales Distribution By Product Pack
                        </h3>
                        <div className="flex flex-col gap-4 py-3 justify-center h-full max-h-[180px] overflow-y-auto">
                          {(() => {
                            const distData = getProductDistributionData();
                            const totalItems = distData.reduce((sum, d) => sum + d.value, 0) || 1;
                            if (distData.length === 0) {
                              return <p className="text-xs text-[#3A2E26]/50 italic text-center">No items ordered yet.</p>;
                            }
                            return distData.map((d, i) => {
                              const pct = Math.round((d.value / totalItems) * 100);
                              const barColors = ["bg-[#7A8B6F]", "bg-[#C97C5D]", "bg-amber-500", "bg-[#3A2E26]"];
                              const color = barColors[i % barColors.length];
                              return (
                                <div key={i} className="space-y-1 px-1">
                                  <div className="flex justify-between items-center text-xs font-bold">
                                    <span className="text-[#3A2E26]/80">{d.label}</span>
                                    <span className="text-[#3A2E26]">{d.value} Qty ({pct}%)</span>
                                  </div>
                                  <div className="w-full bg-[#3A2E26]/5 h-2.5 rounded-full overflow-hidden">
                                    <div className={`h-full ${color} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }}></div>
                                  </div>
                                </div>
                              );
                            });
                          })()}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Dual Column: Recent Orders & Recent Users */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Recent Orders List */}
                    <div className="bg-white rounded-3xl border border-[#3A2E26]/10 shadow-sm p-6">
                      <div className="border-b border-[#3A2E26]/10 pb-3 mb-4 flex justify-between items-center">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70">Recent Orders</h3>
                        <button onClick={() => setActiveTab('orders')} className="text-[10px] font-bold uppercase text-[#7A8B6F] hover:underline">View All</button>
                      </div>
                      {(() => {
                        const filteredReg = orders.filter(o => {
                          if (statsFilter === 'online' && o.isOffline) return false;
                          if (statsFilter === 'offline' && !o.isOffline) return false;
                          if (statsFilter === 'manual') return false;
                          return true;
                        }).map(o => ({
                          id: o._id,
                          displayId: o.orderId,
                          customerName: o.shippingAddress?.fullName || 'Customer',
                          date: o.created_at,
                          total: o.grandTotal,
                          paymentMethod: o.paymentMethod || 'Online'
                        }));

                        const filteredMo = (statsFilter === 'all' || statsFilter === 'manual') ? manualOrders.filter(mo => mo.status === 'Delivered').map(mo => ({
                          id: mo._id || mo.orderId,
                          displayId: formatManualOrderId(mo.orderId || mo._id),
                          customerName: mo.customerName,
                          date: mo.saleDateTime || mo.created_at,
                          total: mo.totalPrice,
                          paymentMethod: formatPaymentMethodShort(mo.paymentMethod)
                        })) : [];

                        const combinedRecent = [...filteredReg, ...filteredMo].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0)).slice(0, 5);

                        if (combinedRecent.length === 0) {
                          return <p className="text-xs text-[#3A2E26]/60">No transaction data logged yet.</p>;
                        }

                        return (
                          <div className="divide-y divide-[#3A2E26]/10">
                            {combinedRecent.map((order) => (
                              <div key={order.id} className="py-3 flex justify-between items-center flex-wrap gap-2 text-xs">
                                <div className="flex items-center gap-3">
                                  <div className="bg-[#3A2E26]/5 p-2 rounded-xl text-[#3A2E26]/80">
                                    <Package className="w-4 h-4" />
                                  </div>
                                  <div>
                                    <p className="font-bold text-[#3A2E26]">{order.displayId}</p>
                                    <p className="text-[10px] text-[#3A2E26]/60 font-semibold">{order.customerName} &bull; {formatDate(order.date)}</p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="font-bold text-[#3A2E26]">{formatCurrency(order.total)}</p>
                                  <p className="text-[9px] uppercase tracking-widest text-[#7A8B6F] font-bold bg-[#7A8B6F]/10 px-2 py-0.5 rounded-full inline-block mt-0.5">
                                    {order.paymentMethod}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </div>

                    {/* Recent Users List */}
                    <div className="bg-white rounded-3xl border border-[#3A2E26]/10 shadow-sm p-6">
                      <div className="border-b border-[#3A2E26]/10 pb-3 mb-4 flex justify-between items-center">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70">Recently Joined Customers</h3>
                        <button onClick={() => setActiveTab('customers')} className="text-[10px] font-bold uppercase text-[#7A8B6F] hover:underline">View All</button>
                      </div>
                      {recentUsers.length === 0 ? (
                        <p className="text-xs text-[#3A2E26]/60">No customer records logged yet.</p>
                      ) : (
                        <div className="divide-y divide-[#3A2E26]/10">
                          {recentUsers.map((user) => (
                            <div key={user.id} className="py-3 flex justify-between items-center flex-wrap gap-2 text-xs">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-[#C97C5D]/10 text-[#C97C5D] flex items-center justify-center font-bold">
                                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                                </div>
                                <div>
                                  <p className="font-bold text-[#3A2E26]">{user.name}</p>
                                  <p className="text-[10px] text-[#3A2E26]/60 font-semibold">{user.email || user.mobile}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="text-[10px] text-[#3A2E26]/50 font-bold">{formatDate(user.created_at).split(',')[0]}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: Orders */}
              {activeTab === 'orders' && (
                <div className="flex flex-col gap-6">
                  {/* Title & Filter Bar (Single Line Layout on Desktop) */}
                  <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 border-b border-[#3A2E26]/10 pb-4">
                    <div className="shrink-0 flex items-center gap-3">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h2 className="text-xl font-bold tracking-tight uppercase text-[#3A2E26] font-sans">Order Management</h2>
                        </div>
                        <p className="text-xs text-[#3A2E26]/60 mt-0.5">Track customer purchases and verify fulfillment details</p>
                      </div>
                    </div>
                    {/* Source Filters, Shipment Status, Date Filter, Search Bar, Log Offline Sale */}
                    <div className="flex items-center gap-2.5 w-full xl:w-auto flex-wrap sm:flex-nowrap">
                      {/* Source Filters */}
                      <div className="flex bg-[#3A2E26]/5 p-1 rounded-xl border border-[#3A2E26]/10 shrink-0">
                        {['all', 'online', 'offline'].map((source) => (
                          <button
                            key={source}
                            onClick={() => setOrderSourceFilter(source)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                              orderSourceFilter === source
                                ? 'bg-[#3A2E26] text-white shadow-xs'
                                : 'text-[#3A2E26]/60 hover:text-[#3A2E26]'
                            }`}
                          >
                            {source}
                          </button>
                        ))}
                      </div>

                      {/* Shipment Status Filter Dropdown */}
                      <div className="relative shrink-0" ref={shipmentStatusDropdownRef}>
                        <button
                          type="button"
                          onClick={() => setIsShipmentStatusDropdownOpen(!isShipmentStatusDropdownOpen)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                            selectedShipmentStatuses.length > 0
                              ? 'bg-[#3A2E26] text-white border-[#3A2E26] shadow-sm'
                              : 'bg-white text-[#3A2E26]/80 border-[#3A2E26]/15 hover:border-[#3A2E26]/40'
                          }`}
                        >
                          <span>
                            Shipment Status {selectedShipmentStatuses.length > 0 ? `(${selectedShipmentStatuses.length})` : ''}
                          </span>
                          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isShipmentStatusDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {isShipmentStatusDropdownOpen && (
                          <>
                            <div 
                              className="fixed inset-0 z-40" 
                              onClick={() => setIsShipmentStatusDropdownOpen(false)} 
                            />
                            <div className="absolute left-0 sm:right-0 sm:left-auto mt-2 w-72 bg-white rounded-2xl shadow-xl border border-gray-200 z-50 p-4 flex flex-col gap-3 font-sans animate-in fade-in zoom-in-95 duration-150">
                              {/* Search Box */}
                              <div className="relative">
                                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                  type="text"
                                  placeholder="Search Shipment Status"
                                  value={shipmentStatusSearch}
                                  onChange={(e) => setShipmentStatusSearch(e.target.value)}
                                  className="w-full pl-8 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#3A2E26] transition-all"
                                />
                              </div>

                              {/* Checkbox Options List */}
                              <div className="max-h-52 overflow-y-auto flex flex-col gap-1 pr-1">
                                {SHIPMENT_STATUS_OPTIONS
                                  .filter(st => st.toLowerCase().includes(shipmentStatusSearch.toLowerCase()))
                                  .map(st => {
                                    const isChecked = selectedShipmentStatuses.includes(st);
                                    return (
                                      <label
                                        key={st}
                                        className="flex items-center justify-between p-2 rounded-xl hover:bg-gray-50 cursor-pointer text-xs font-medium text-gray-700 transition-colors"
                                      >
                                        <div className="flex items-center gap-2.5">
                                          <input
                                            type="checkbox"
                                            checked={isChecked}
                                            onChange={() => {
                                              if (isChecked) {
                                                setSelectedShipmentStatuses(prev => prev.filter(s => s !== st));
                                              } else {
                                                setSelectedShipmentStatuses(prev => [...prev, st]);
                                              }
                                            }}
                                            className="w-4 h-4 rounded border-gray-300 text-[#3A2E26] focus:ring-[#3A2E26]"
                                          />
                                          <span>{st}</span>
                                        </div>
                                      </label>
                                    );
                                  })}
                              </div>

                              {/* Footer with Done button */}
                              <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-1">
                                {selectedShipmentStatuses.length > 0 ? (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedShipmentStatuses([])}
                                    className="text-[11px] font-bold text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
                                  >
                                    Clear filter
                                  </button>
                                ) : <div />}

                                <button
                                  type="button"
                                  onClick={() => setIsShipmentStatusDropdownOpen(false)}
                                  className="px-5 py-2 bg-[#1E232A] hover:bg-[#111418] text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer ml-auto"
                                >
                                  Done
                                </button>
                              </div>
                            </div>
                          </>
                        )}
                      </div>

                      {/* Date Filter Dropdown (Theme Color Matched #7A8B6F) */}
                      <div className="relative shrink-0" ref={dateDropdownRef}>
                        <button
                          type="button"
                          onClick={() => setIsDateDropdownOpen(!isDateDropdownOpen)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                            isDateFilterActive
                              ? 'bg-[#7A8B6F]/10 text-[#7A8B6F] border-[#7A8B6F]/40 shadow-sm'
                              : 'bg-white text-[#3A2E26]/80 border-[#3A2E26]/15 hover:border-[#3A2E26]/40'
                          }`}
                        >
                          <Calendar className={`w-4 h-4 ${isDateFilterActive ? 'text-[#7A8B6F]' : 'text-[#7A8B6F]'}`} />
                          <span className="font-semibold text-[#7A8B6F]">
                            {dateFilterLabel}
                          </span>
                          {isDateFilterActive && (
                            <span
                              onClick={(e) => {
                                e.stopPropagation();
                                setOrderDateRange({ startDate: null, endDate: null });
                                setSelectedOrderDates([]);
                              }}
                              className="p-0.5 hover:bg-gray-200 rounded-full transition-colors ml-0.5"
                              title="Clear date filter"
                            >
                              <X className="w-3.5 h-3.5 text-gray-500 hover:text-gray-800" />
                            </span>
                          )}
                          <ChevronDown className={`w-3.5 h-3.5 text-gray-500 transition-transform ${isDateDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {isDateDropdownOpen && (
                          <>
                            <div 
                              className="fixed inset-0 z-40" 
                              onClick={() => setIsDateDropdownOpen(false)} 
                            />
                            <div className="absolute left-0 sm:right-0 sm:left-auto mt-2 w-80 bg-white rounded-3xl shadow-2xl border border-gray-100 z-50 p-4 flex flex-col gap-3 font-sans animate-in fade-in zoom-in-95 duration-150">
                              
                              {/* Selected Summary Badge */}
                              <div className="text-[11px] text-[#3A2E26] font-medium text-center bg-[#7A8B6F]/5 py-2 px-3 rounded-xl border border-[#7A8B6F]/15">
                                {orderDateRange.startDate && orderDateRange.endDate ? (
                                  <span className="text-[#7A8B6F] font-bold">
                                    {formatDateDDMMYYYY(orderDateRange.startDate)} &rarr; {formatDateDDMMYYYY(orderDateRange.endDate)}
                                  </span>
                                ) : orderDateRange.startDate ? (
                                  <span>Select End Date (Start: <strong className="text-[#7A8B6F]">{formatDateDDMMYYYY(orderDateRange.startDate)}</strong>)</span>
                                ) : (
                                  <span>Select Start Date & End Date</span>
                                )}
                                 </div>

                              {/* Month Navigation Header */}
                              <div className="flex items-center justify-between px-1 pt-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const d = new Date(calendarViewDate);
                                    d.setMonth(d.getMonth() - 1);
                                    setCalendarViewDate(d);
                                  }}
                                  className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-600 cursor-pointer transition-colors"
                                >
                                  &lt;
                                </button>
                                <div className="font-bold text-sm text-[#3A2E26]">
                                  {calendarViewDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const d = new Date(calendarViewDate);
                                    d.setMonth(d.getMonth() + 1);
                                    setCalendarViewDate(d);
                                  }}
                                  className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-600 cursor-pointer transition-colors"
                                >
                                  &gt;
                                </button>
                              </div>

                              {/* Calendar Grid */}
                              <div>
                                {/* Weekday Labels */}
                                <div className="grid grid-cols-7 text-center mb-1">
                                  {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
                                    <span key={day} className="text-[11px] font-semibold text-gray-400 py-1">
                                      {day}
                                    </span>
                                  ))}
                                </div>

                                {/* Calendar Days */}
                                <div className="grid grid-cols-7 gap-y-1 text-center">
                                  {getCalendarDays(calendarViewDate.getFullYear(), calendarViewDate.getMonth()).map((cell, idx) => {
                                    const { dateStr, dayNum, isCurrentMonth } = cell;

                                    let isStart = false;
                                    let isEnd = false;
                                    let isInRange = false;

                                    const start = orderDateRange.startDate;
                                    const end = orderDateRange.endDate;

                                    isStart = dateStr === start;
                                    isEnd = dateStr === end;

                                    if (start && end) {
                                      isInRange = dateStr >= start && dateStr <= end;
                                    } else if (start && hoveredDate) {
                                      const min = start < hoveredDate ? start : hoveredDate;
                                      const max = start < hoveredDate ? hoveredDate : start;
                                      isInRange = dateStr >= min && dateStr <= max;
                                    }

                                    const isBetween = isInRange && !isStart && !isEnd;

                                    return (
                                      <button
                                        key={idx}
                                        type="button"
                                        onMouseEnter={() => setHoveredDate(dateStr)}
                                        onMouseLeave={() => setHoveredDate(null)}
                                        onClick={() => {
                                          if (!orderDateRange.startDate || (orderDateRange.startDate && orderDateRange.endDate)) {
                                            setOrderDateRange({ startDate: dateStr, endDate: null });
                                          } else {
                                            if (dateStr < orderDateRange.startDate) {
                                              setOrderDateRange({ startDate: dateStr, endDate: null });
                                            } else {
                                              setOrderDateRange({ ...orderDateRange, endDate: dateStr });
                                            }
                                          }
                                        }}
                                        className={`relative h-8 flex items-center justify-center text-xs font-semibold cursor-pointer transition-all ${
                                          !isCurrentMonth ? 'text-gray-300' : 'text-[#3A2E26]'
                                        } ${
                                          isStart && isEnd
                                            ? 'bg-[#7A8B6F] text-white rounded-xl font-bold shadow-sm z-10'
                                            : isStart
                                            ? 'bg-[#7A8B6F] text-white rounded-l-xl font-bold shadow-sm z-10'
                                            : isEnd
                                            ? 'bg-[#7A8B6F] text-white rounded-r-xl font-bold shadow-sm z-10'
                                            : isBetween
                                            ? 'bg-[#7A8B6F]/15 text-[#3A2E26] font-bold'
                                            : 'hover:bg-gray-100 rounded-xl'
                                        }`}
                                      >
                                        {dayNum}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Footer Actions */}
                              <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-1">
                                {isDateFilterActive ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOrderDateRange({ startDate: null, endDate: null });
                                      setSelectedOrderDates([]);
                                    }}
                                    className="text-[11px] font-bold text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
                                  >
                                    Clear filter
                                  </button>
                                ) : <div />}

                                <button
                                  type="button"
                                  onClick={() => setIsDateDropdownOpen(false)}
                                  className="px-5 py-2 bg-[#3A2E26] hover:bg-[#251D18] text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer ml-auto"
                                >
                                  Done
                                </button>
                              </div>

                            </div>
                          </>
                        )}
                      </div>

                      <div className="relative w-full sm:w-44 xl:w-48 shrink-0">
                        <Search className="w-4 h-4 text-[#3A2E26]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input 
                          type="text"
                          placeholder="Search ID, name or email..."
                          value={orderSearch}
                          onChange={(e) => setOrderSearch(e.target.value)}
                          className="w-full pl-10 pr-3 py-2 bg-white border border-[#3A2E26]/10 rounded-2xl text-xs focus:outline-none focus:border-[#3A2E26] transition-all font-medium"
                        />
                      </div>

                      {/* Single Export Dropdown Button */}
                      <div className="relative shrink-0" ref={exportDropdownRef}>
                        <button
                          type="button"
                          onClick={() => setIsExportDropdownOpen(!isExportDropdownOpen)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                            isExportDropdownOpen
                              ? 'bg-[#3A2E26] text-white border-[#3A2E26] shadow-sm'
                              : 'bg-white text-[#3A2E26]/80 border-[#3A2E26]/15 hover:border-[#3A2E26]/40'
                          }`}
                        >
                          <Download className="w-3.5 h-3.5 text-[#7A8B6F]" />
                          <span>Export</span>
                          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExportDropdownOpen ? 'rotate-180' : 'text-gray-500'}`} />
                        </button>

                        {isExportDropdownOpen && (
                          <>
                            <div 
                              className="fixed inset-0 z-40" 
                              onClick={() => setIsExportDropdownOpen(false)} 
                            />
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 p-2 flex flex-col gap-1 font-sans animate-in fade-in zoom-in-95 duration-150">
                              {/* Option 1: PDF */}
                              <button
                                type="button"
                                onClick={async () => {
                                  setIsExportDropdownOpen(false);
                                  const filterSummary = {
                                    source: orderSourceFilter,
                                    statuses: selectedShipmentStatuses,
                                    dateRange: orderDateRange.startDate && orderDateRange.endDate 
                                      ? `${formatDateDDMMYYYY(orderDateRange.startDate)} - ${formatDateDDMMYYYY(orderDateRange.endDate)}` 
                                      : (orderDateRange.startDate ? `From ${formatDateDDMMYYYY(orderDateRange.startDate)}` : ''),
                                    search: orderSearch
                                  };
                                  try {
                                    const allMatching = await getAdminOrders(token, buildOrderFilterParams());
                                    const exportList = Array.isArray(allMatching) ? allMatching : (allMatching?.orders || paginatedOrders);
                                    exportOrdersToPDF(exportList, filterSummary);
                                    if (showNotification) {
                                      showNotification(`Successfully exported ${exportList.length} order(s) to PDF!`, 'success');
                                    }
                                  } catch (err) {
                                    if (showNotification) {
                                      showNotification(err.message || 'Failed to export orders to PDF', 'error');
                                    }
                                  }
                                }}
                                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-gray-50 text-[#3A2E26] font-bold text-xs transition-colors cursor-pointer text-left w-full"
                              >
                                <FileText className="w-4 h-4 text-rose-600 shrink-0" />
                                <span>Export to PDF</span>
                              </button>

                              {/* Option 2: Excel */}
                              <button
                                type="button"
                                onClick={async () => {
                                  setIsExportDropdownOpen(false);
                                  const filterSummary = {
                                    source: orderSourceFilter,
                                    statuses: selectedShipmentStatuses,
                                    dateRange: orderDateRange.startDate && orderDateRange.endDate 
                                      ? `${formatDateDDMMYYYY(orderDateRange.startDate)} - ${formatDateDDMMYYYY(orderDateRange.endDate)}` 
                                      : (orderDateRange.startDate ? `From ${formatDateDDMMYYYY(orderDateRange.startDate)}` : ''),
                                    search: orderSearch
                                  };
                                  try {
                                    const allMatching = await getAdminOrders(token, buildOrderFilterParams());
                                    const exportList = Array.isArray(allMatching) ? allMatching : (allMatching?.orders || paginatedOrders);
                                    exportOrdersToExcel(exportList, filterSummary);
                                    if (showNotification) {
                                      showNotification(`Successfully exported ${exportList.length} order(s) to Excel!`, 'success');
                                    }
                                  } catch (err) {
                                    if (showNotification) {
                                      showNotification(err.message || 'Failed to export orders to Excel', 'error');
                                    }
                                  }
                                }}
                                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-gray-50 text-[#3A2E26] font-bold text-xs transition-colors cursor-pointer text-left w-full"
                              >
                                <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                                <span>Export to Excel</span>
                              </button>
                            </div>
                          </>
                        )}
                      </div>

                      <button
                        onClick={handleOpenOfflineSaleModal}
                        className="flex items-center gap-1.5 px-3.5 py-2 bg-[#7A8B6F] hover:bg-[#68785c] text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-sm cursor-pointer shrink-0"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Log Offline Sale</span>
                      </button>
                    </div>
                  </div>



                  {/* Bulk Operations Action Bar */}
                  {selectedOrderIds.length > 0 && (
                    <div className="mb-4 p-4 bg-[#3A2E26] text-white rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-md animate-fadeIn">
                      <div className="flex items-center gap-3">
                        <span className="bg-[#7A8B6F] text-white font-bold text-xs px-3 py-1.5 rounded-xl shadow-xs">
                          {selectedOrderIds.length} Order{selectedOrderIds.length > 1 ? 's' : ''} Selected
                        </span>
                        <span className="text-xs text-[#E6D5C3]">
                          Choose a bulk action for selected orders
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={handlePromptBulkShip}
                          className="px-3.5 py-1.5 bg-[#7A8B6F] hover:bg-[#68785c] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 border-none shadow-xs"
                        >
                          <Truck className="w-4 h-4" />
                          <span>Ship Order</span>
                        </button>
                        <button
                          type="button"
                          onClick={handlePromptBulkPickup}
                          className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 border-none shadow-xs"
                        >
                          <Calendar className="w-4 h-4" />
                          <span>Pickup Order</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedOrderIds([])}
                          className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer border-none"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Orders Data Table */}
                  <div className="bg-white rounded-3xl border border-[#3A2E26]/10 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-[#3A2E26]/5 border-b border-[#3A2E26]/10 text-[10px] font-bold uppercase tracking-widest text-[#3A2E26]/60">
                            <th className="p-4 pl-6 w-10">
                              <input
                                type="checkbox"
                                checked={paginatedOrders.length > 0 && paginatedOrders.every(o => selectedOrderIds.includes(o.orderId || o._id))}
                                onChange={() => handleSelectAllOrders(paginatedOrders)}
                                className="w-4 h-4 accent-[#7A8B6F] rounded cursor-pointer align-middle"
                                title="Select All Visible Orders"
                              />
                            </th>
                            <th className="p-4">Order ID</th>
                            <th className="p-4 min-w-[220px]">Customer Details</th>
                            <th className="p-4 min-w-[220px]">Items Summary</th>
                            <th className="p-4">Payment Method</th>
                            <th className="p-4">Order Date</th>
                            <th className="p-4 text-right">Total Amount</th>
                            <th className="p-4 pr-6 text-right">Fulfillment</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#3A2E26]/10 text-xs">
                          {ordersLoading ? (
                            <tr>
                              <td colSpan="8" className="p-8 text-center text-[#3A2E26]/60 font-semibold">
                                Loading orders...
                              </td>
                            </tr>
                          ) : paginatedOrders.length === 0 ? (
                            <tr>
                              <td colSpan="8" className="p-8 text-center text-[#3A2E26]/50">
                                No matching order records located.
                              </td>
                            </tr>
                          ) : (
                            paginatedOrders.map((order) => {
                              const isSelected = selectedOrderIds.includes(order.orderId || order._id);
                              return (
                              <tr key={order._id} className={`hover:bg-[#3A2E26]/5 transition-colors ${isSelected ? 'bg-[#7A8B6F]/10' : ''}`}>
                                <td className="p-4 pl-6 align-top w-10">
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => handleToggleSelectOrder(order.orderId || order._id)}
                                    className="w-4 h-4 accent-[#7A8B6F] rounded cursor-pointer mt-1"
                                  />
                                </td>
                                <td className="p-4 align-top">
                                  <div className="flex flex-col gap-1">
                                    <span className="font-bold text-[#3A2E26]">{order.orderId}</span>
                                    {order.status === 'cancelled' || order.fulfillment?.status?.toLowerCase() === 'cancelled' ? (
                                      <span className="text-[8px] font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded-md inline-block w-fit">CANCELLED</span>
                                    ) : order.isOffline ? (
                                      <span className="text-[8px] font-bold uppercase tracking-wider text-amber-850 bg-amber-50 border border-amber-200/50 px-1.5 py-0.5 rounded-md inline-block w-fit">Offline</span>
                                    ) : (
                                      <span className="text-[8px] font-bold uppercase tracking-wider text-green-800 bg-green-50 border border-green-200 px-1.5 py-0.5 rounded-md inline-block w-fit">Online</span>
                                    )}
                                  </div>
                                </td>
                                <td className="p-4 align-top min-w-[220px] max-w-[300px]">
                                  <div className="font-bold text-[#3A2E26]">{order.shippingAddress?.fullName}</div>
                                  <div className="text-[10px] text-[#3A2E26]/60 flex flex-col gap-1 mt-1 font-semibold">
                                    <span className="flex items-center gap-1.5 break-all"><Mail className="w-3 h-3 text-[#C97C5D] shrink-0" /> {order.shippingAddress?.email || 'No email'}</span>
                                    <span className="flex items-center gap-1.5"><Phone className="w-3 h-3 text-[#C97C5D] shrink-0" /> {order.shippingAddress?.phone}</span>
                                    <span className="flex items-start gap-1.5 mt-0.5"><MapPin className="w-3.5 h-3.5 text-[#C97C5D] shrink-0" /> {order.shippingAddress?.address}, {order.shippingAddress?.city} - {order.shippingAddress?.pincode}</span>
                                  </div>
                                  {order.notes && (
                                    <div className="text-[10px] text-amber-850 bg-amber-50/50 border border-amber-250/20 rounded-xl p-2.5 mt-2 font-medium">
                                      Note: {order.notes}
                                    </div>
                                  )}
                                </td>
                                <td className="p-4 align-top min-w-[220px]">
                                  <div className="flex flex-col gap-1.5">
                                    {order.cartItems?.map((item, idx) => (
                                      <div key={idx} className="flex items-center gap-2.5 bg-[#3A2E26]/5 px-2.5 py-1.5 rounded-xl border border-[#3A2E26]/10 text-[11px] font-bold text-[#3A2E26]">
                                        {item.image && (
                                          <img src={item.image} alt={item.title} className="w-8 h-8 object-cover rounded-lg border border-[#3A2E26]/10 shrink-0" />
                                        )}
                                        <div className="min-w-0 flex-1 leading-snug">
                                          <span>{item.title}</span>
                                          <span className="text-[#3A2E26]/50 ml-1 whitespace-nowrap">x{item.quantity}</span>
                                          {item.isSubscription && (
                                            <span className="ml-1 text-[9px] text-[#7A8B6F] font-bold bg-[#7A8B6F]/10 px-1 rounded-md whitespace-nowrap">Sub</span>
                                          )}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </td>
                                <td className="p-4 align-top">
                                  <span className="inline-block px-2.5 py-1 bg-[#3A2E26]/5 text-[#3A2E26]/80 rounded-full text-[10px] font-bold uppercase tracking-wider border border-[#3A2E26]/10">
                                    {order.paymentMethod}
                                  </span>
                                </td>
                                <td className="p-4 align-top text-[10px] font-semibold text-[#3A2E26]/75 whitespace-nowrap">{formatDate(order.created_at)}</td>
                                <td className="p-4 align-top text-right font-bold text-sm text-[#3A2E26]">
                                  {formatCurrency(order.grandTotal)}
                                </td>
                                <td className="p-4 pr-6 align-top text-right">
                                  {order.status === 'cancelled' || order.fulfillment?.status?.toLowerCase() === 'cancelled' ? (
                                    <div className="flex items-center justify-end gap-2">
                                      <div className="flex flex-col items-end gap-0.5">
                                        <span className="px-2.5 py-1 bg-red-50 text-red-600 border border-red-200 rounded-xl text-[10px] font-bold uppercase tracking-wider">
                                          Cancelled
                                        </span>
                                        {order.cancelled_by && (
                                          <span className="text-[9px] text-gray-500 font-medium">By {order.cancelled_by.replace(/\s*\(guest\)/gi, '')}</span>
                                        )}
                                      </div>
                                      <button
                                        onClick={() => handleDeleteOrder(order.orderId || order._id)}
                                        title="Delete Order Permanently"
                                        className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors cursor-pointer border-none flex items-center justify-center shrink-0"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>

                                  ) : order.fulfillment ? (
                                    <div className="flex flex-col items-end gap-1.5 font-sans">
                                      <div className="flex items-center gap-1.5">
                                        <span className="px-2 py-0.5 bg-[#7A8B6F]/10 text-[#7A8B6F] border border-[#7A8B6F]/20 rounded-md text-[9px] font-bold uppercase tracking-wider">
                                          Delhivery
                                        </span>
                                        <span className="text-[10px] font-mono font-bold text-gray-700 bg-gray-100 px-1.5 py-0.5 rounded">
                                          {order.fulfillment.awb}
                                        </span>
                                      </div>
                                      <div className="text-[10px] font-bold text-[#3A2E26]/60">
                                        Status: <span className="text-[#3A2E26] font-semibold">{order.fulfillment.status || getShipmentStatus(order)}</span>
                                      </div>
                                      <div className="flex gap-2 justify-end mt-1 flex-wrap items-center">
                                        {(() => {
                                          const shipSt = getShipmentStatus(order);
                                          const isDelivered = order.status === 'delivered' || order.fulfillment?.status?.toLowerCase() === 'delivered' || shipSt === 'Delivered' || shipSt === 'Returned to Origin';
                                          const isScheduled = order.fulfillment?.pickup_scheduled || ['Ready for pickup', 'In transit', 'RTO - In transit', 'Out for delivery', 'In-Transit'].includes(shipSt);
                                          
                                          if (isDelivered) return null;
                                          if (isScheduled) {
                                            return (
                                              <span className="px-3 py-1 bg-[#A4B59B] text-white text-[9px] font-bold rounded-full uppercase tracking-wider inline-flex items-center justify-center shadow-sm select-none pointer-events-none cursor-default">
                                                SCHEDULED
                                              </span>
                                            );
                                          }
                                          return (
                                            <button
                                              onClick={() => handleSchedulePickup(order.orderId)}
                                              className="px-2 py-1 bg-[#7A8B6F] hover:bg-[#68785c] text-white text-[9px] font-bold rounded-lg uppercase tracking-wider transition-colors cursor-pointer border-none"
                                            >
                                              Pickup
                                            </button>
                                          );
                                        })()}
                                        {(order.fulfillment.label_url || order.fulfillment.awb) && (
                                           <button
                                              onClick={() => {
                                                if (order.fulfillment.label_url) {
                                                  const fullLabelUrl = order.fulfillment.label_url.startsWith('/')
                                                    ? `${API_URL}${order.fulfillment.label_url}`
                                                    : order.fulfillment.label_url;
                                                  window.open(fullLabelUrl, '_blank');
                                                } else {
                                                  handleFetchLabel(order.fulfillment.awb);
                                                }
                                              }}
                                              className="cursor-pointer px-2.5 py-1 bg-white border border-[#E6D5C3] hover:bg-[#7A8B6F]/10 hover:border-[#7A8B6F]/30 text-[#3A2E26] text-[9px] font-bold rounded-lg uppercase tracking-wider transition-all no-underline inline-flex items-center gap-1 shadow-sm"
                                            >
                                             <svg className="w-2.5 h-2.5 text-[#7A8B6F]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H7a2 2 0 00-2 2v4h10z" /></svg>
                                             Label
                                           </button>
                                         )}
                                        <button
                                          onClick={() => handleCancelShipment(order.orderId)}
                                          className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 text-[9px] font-bold rounded-lg uppercase tracking-wider transition-colors cursor-pointer border-none"
                                        >
                                          Cancel
                                        </button>
                                        <button
                                          onClick={() => handleDeleteOrder(order.orderId || order._id)}
                                          title="Delete Order Permanently"
                                          className="p-1 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors cursor-pointer border-none flex items-center justify-center shrink-0"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="flex items-center justify-end gap-2">
                                      <button
                                        onClick={() => {
                                          const isCod = ['cash', 'cod', 'cash on delivery'].includes(String(order.paymentMethod || '').trim().toLowerCase()) || order.payment_status === 'COD';
                                          setShippingPaymentMode(isCod ? 'COD' : 'Prepaid');
                                          setSelectedOrderForShipping(order);
                                          setServiceabilityResult(null);
                                        }}
                                        className="px-3.5 py-1.5 bg-[#3A2E26] hover:bg-[#2A201A] text-white rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 border-none whitespace-nowrap shrink-0"
                                      >
                                        <Truck className="w-3.5 h-3.5 shrink-0" />
                                        <span>Ship Order</span>
                                      </button>
                                      <button
                                        onClick={() => order.isOffline ? handleEditOfflineSale(order) : handleEditOnlineOrder(order)}
                                        title={order.isOffline ? 'Edit Offline Sale' : 'Edit Order'}
                                        className="p-1.5 bg-[#C97C5D]/10 hover:bg-[#C97C5D]/20 text-[#C97C5D] rounded-lg transition-colors cursor-pointer border-none flex items-center justify-center shrink-0"
                                      >
                                        <Edit className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteOrder(order.orderId || order._id)}
                                        title="Delete Order Permanently"
                                        className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors cursor-pointer border-none flex items-center justify-center shrink-0"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        )}
                        </tbody>
                      </table>
                    </div>
                    {/* Pagination Bar */}
                    {ordersTotal > 0 && (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-[#3A2E26]/10 bg-[#3A2E26]/[0.02] text-xs">
                        <div className="flex items-center gap-3 text-[#3A2E26]/70 font-semibold">
                          <span>
                            Showing {((ordersPage - 1) * ordersPerPage) + 1}–{Math.min(ordersPage * ordersPerPage, ordersTotal)} of {ordersTotal} orders
                          </span>
                          <select
                            value={ordersPerPage}
                            onChange={(e) => {
                              const nextLimit = Number(e.target.value);
                              setOrdersPerPage(nextLimit);
                              setOrdersPage(1);
                            }}
                            className="bg-white border border-[#3A2E26]/15 rounded-lg px-2 py-1 text-xs font-bold text-[#3A2E26] cursor-pointer outline-none"
                          >
                            <option value={25}>25 / page</option>
                            <option value={50}>50 / page</option>
                            <option value={100}>100 / page</option>
                          </select>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={ordersPage <= 1 || ordersLoading}
                            onClick={() => fetchPaginatedOrders(ordersPage - 1, ordersPerPage)}
                            className="px-3 py-1.5 rounded-lg border border-[#3A2E26]/15 bg-white text-[#3A2E26] font-bold disabled:opacity-40 hover:bg-[#3A2E26]/5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                          >
                            Prev
                          </button>
                          {Array.from({ length: ordersTotalPages }, (_, i) => i + 1)
                            .filter(p => p === 1 || p === ordersTotalPages || Math.abs(p - ordersPage) <= 1)
                            .reduce((acc, p, idx, arr) => {
                              if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
                              acc.push(p);
                              return acc;
                            }, [])
                            .map((item, idx) =>
                              item === '...' ? (
                                <span key={`ellipsis-${idx}`} className="px-2 text-[#3A2E26]/40 font-bold">...</span>
                              ) : (
                                <button
                                  key={item}
                                  type="button"
                                  disabled={ordersLoading}
                                  onClick={() => fetchPaginatedOrders(item, ordersPerPage)}
                                  className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer border ${
                                    ordersPage === item
                                      ? 'bg-[#3A2E26] text-white border-[#3A2E26]'
                                      : 'bg-white text-[#3A2E26] border-[#3A2E26]/15 hover:bg-[#3A2E26]/5'
                                  }`}
                                >
                                  {item}
                                </button>
                              )
                            )}
                          <button
                            type="button"
                            disabled={ordersPage >= ordersTotalPages || ordersLoading}
                            onClick={() => fetchPaginatedOrders(ordersPage + 1, ordersPerPage)}
                            className="px-3 py-1.5 rounded-lg border border-[#3A2E26]/15 bg-white text-[#3A2E26] font-bold disabled:opacity-40 hover:bg-[#3A2E26]/5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tab: GST Report */}
              {activeTab === 'gst_report' && (
                <div className="flex flex-col gap-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#3A2E26]/10 pb-4">
                    <div>
                      <h2 className="text-xl font-bold tracking-tight uppercase text-[#3A2E26] font-sans flex items-center gap-2">
                        <Percent className="w-5 h-5 text-[#C97C5D]" />
                        <span>GST Report</span>
                      </h2>
                      <p className="text-xs text-[#3A2E26]/60">
                        Order-wise sales: Delhivery shipments, offline sales and delivered manual orders. GST {gstReport?.gstRate ?? 5}% included in price. Same state as seller ({gstReport?.sellerState || settingsForm.delhivery?.pickup_state || 'Gujarat'}) = CGST + SGST, other states = IGST.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => exportGstReportToExcel(gstReport)}
                        disabled={!gstReport?.rows?.length}
                        className="px-4 py-2.5 bg-[#7A8B6F] hover:bg-[#68785c] disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer uppercase tracking-wider border-none"
                      >
                        <FileSpreadsheet className="w-4 h-4" />
                        <span>Excel</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => exportGstReportToPDF(gstReport)}
                        disabled={!gstReport?.rows?.length}
                        className="px-4 py-2.5 bg-[#3A2E26] hover:bg-[#2A201A] disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer uppercase tracking-wider border-none"
                      >
                        <Download className="w-4 h-4" />
                        <span>PDF</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-end gap-3 bg-white/60 border border-[#E6D5C3]/50 rounded-2xl p-4">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1">From (Order Date)</label>
                      <input
                        type="date"
                        value={gstFrom}
                        onChange={(e) => setGstFrom(e.target.value)}
                        className="px-3 py-2 bg-white border border-[#E6D5C3] rounded-xl text-xs font-semibold text-[#3A2E26]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1">To (Order Date)</label>
                      <input
                        type="date"
                        value={gstTo}
                        onChange={(e) => setGstTo(e.target.value)}
                        className="px-3 py-2 bg-white border border-[#E6D5C3] rounded-xl text-xs font-semibold text-[#3A2E26]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleFetchGstReport}
                      disabled={gstLoading}
                      className="px-5 py-2.5 bg-[#C97C5D] hover:bg-[#B36B4C] text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer uppercase tracking-wider border-none whitespace-nowrap"
                    >
                      <RefreshCw className={`w-4 h-4 ${gstLoading ? 'animate-spin' : ''}`} />
                      <span>{gstLoading ? 'Fetching...' : 'Fetch Report'}</span>
                    </button>
                  </div>

                  {gstReport && (
                    <>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                        {[
                          ['Orders', gstReport.totals.orders, false],
                          ['Taxable', gstReport.totals.taxable, true],
                          ['CGST + SGST', gstReport.totals.cgst + gstReport.totals.sgst, true],
                          ['IGST', gstReport.totals.igst, true],
                          ['Total', gstReport.totals.total, true]
                        ].map(([label, val, isMoney]) => (
                          <div key={label} className="bg-white border border-[#E6D5C3]/50 rounded-2xl p-4">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/60">{label}</div>
                            <div className="text-lg font-black text-[#3A2E26] font-sans">{isMoney ? formatGstAmount(val) : val}</div>
                          </div>
                        ))}
                      </div>

                      <div className="bg-white border border-[#E6D5C3]/50 rounded-2xl overflow-x-auto">
                        <table className="w-full text-xs text-[#3A2E26]">
                          <thead className="bg-[#3A2E26]/5 text-[10px] uppercase tracking-wider">
                            <tr>
                              <th className="p-3 text-left">Order Date</th>
                              <th className="p-3 text-left">Delivered Date</th>
                              <th className="p-3 text-left">Order ID</th>
                              <th className="p-3 text-left">Channel</th>
                              <th className="p-3 text-left">Payment</th>
                              <th className="p-3 text-left">State</th>
                              <th className="p-3 text-right">Taxable</th>
                              <th className="p-3 text-right">CGST</th>
                              <th className="p-3 text-right">SGST</th>
                              <th className="p-3 text-right">IGST</th>
                              <th className="p-3 text-right">Total GST</th>
                              <th className="p-3 text-right">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#3A2E26]/5">
                            {gstReport.rows.length === 0 ? (
                              <tr><td colSpan={12} className="p-6 text-center text-[#3A2E26]/50">No sales in this period.</td></tr>
                            ) : gstReport.rows.map(r => (
                              <tr key={`${r.channel}-${r.orderId}-${r.awb}`} className="hover:bg-[#3A2E26]/5">
                                <td className="p-3 whitespace-nowrap">{r.date.split('-').reverse().join('/')}</td>
                                <td className="p-3 whitespace-nowrap">{r.deliveredDate ? r.deliveredDate.split('-').reverse().join('/') : '-'}</td>
                                <td className="p-3 font-bold whitespace-nowrap">
                                  {r.orderId}
                                  {r.source === 'missing' && <span title="Delhivery data missing; order data used" className="ml-1 text-red-700">*</span>}
                                </td>
                                <td className="p-3 whitespace-nowrap">
                                  <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md border ${
                                    r.channel === 'Online' ? 'text-green-800 bg-green-50 border-green-200' : r.channel === 'Offline' ? 'text-amber-800 bg-amber-50 border-amber-200' : 'text-[#C97C5D] bg-[#C97C5D]/10 border-[#C97C5D]/30'
                                  }`}>{r.channel}</span>
                                </td>
                                <td className="p-3 whitespace-nowrap">{r.payment || '-'}</td>
                                <td className="p-3 whitespace-nowrap">{r.state}</td>
                                <td className="p-3 text-right whitespace-nowrap">{formatGstAmount(r.taxable)}</td>
                                <td className="p-3 text-right whitespace-nowrap">{formatGstAmount(r.cgst)}</td>
                                <td className="p-3 text-right whitespace-nowrap">{formatGstAmount(r.sgst)}</td>
                                <td className="p-3 text-right whitespace-nowrap">{formatGstAmount(r.igst)}</td>
                                <td className="p-3 text-right whitespace-nowrap">{formatGstAmount(r.gst)}</td>
                                <td className="p-3 text-right whitespace-nowrap font-bold">{formatGstAmount(r.total)}</td>
                              </tr>
                            ))}
                          </tbody>
                          {gstReport.rows.length > 0 && (
                            <tfoot className="bg-[#E6D5C3]/40 font-bold">
                              <tr>
                                <td className="p-3" colSpan={6}>TOTAL ({gstReport.totals.orders} orders)</td>
                                <td className="p-3 text-right whitespace-nowrap">{formatGstAmount(gstReport.totals.taxable)}</td>
                                <td className="p-3 text-right whitespace-nowrap">{formatGstAmount(gstReport.totals.cgst)}</td>
                                <td className="p-3 text-right whitespace-nowrap">{formatGstAmount(gstReport.totals.sgst)}</td>
                                <td className="p-3 text-right whitespace-nowrap">{formatGstAmount(gstReport.totals.igst)}</td>
                                <td className="p-3 text-right whitespace-nowrap">{formatGstAmount(gstReport.totals.gst)}</td>
                                <td className="p-3 text-right whitespace-nowrap">{formatGstAmount(gstReport.totals.total)}</td>
                              </tr>
                            </tfoot>
                          )}
                        </table>
                      </div>

                      {gstReport.stateSummary.length > 0 && (
                        <div className="bg-white border border-[#E6D5C3]/50 rounded-2xl overflow-x-auto">
                          <div className="px-4 pt-4 text-xs font-bold uppercase tracking-wider text-[#3A2E26]">State-wise Summary</div>
                          <table className="w-full text-xs text-[#3A2E26]">
                            <thead className="text-[10px] uppercase tracking-wider">
                              <tr>
                                <th className="p-3 text-left">State</th>
                                <th className="p-3 text-right">Orders</th>
                                <th className="p-3 text-right">Taxable</th>
                                <th className="p-3 text-right">CGST</th>
                                <th className="p-3 text-right">SGST</th>
                                <th className="p-3 text-right">IGST</th>
                                <th className="p-3 text-right">Total GST</th>
                                <th className="p-3 text-right">Total</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#3A2E26]/5">
                              {gstReport.stateSummary.map(st => (
                                <tr key={st.state}>
                                  <td className="p-3 font-bold">{st.state}</td>
                                  <td className="p-3 text-right whitespace-nowrap">{st.orders}</td>
                                  <td className="p-3 text-right whitespace-nowrap">{formatGstAmount(st.taxable)}</td>
                                  <td className="p-3 text-right whitespace-nowrap">{formatGstAmount(st.cgst)}</td>
                                  <td className="p-3 text-right whitespace-nowrap">{formatGstAmount(st.sgst)}</td>
                                  <td className="p-3 text-right whitespace-nowrap">{formatGstAmount(st.igst)}</td>
                                  <td className="p-3 text-right whitespace-nowrap">{formatGstAmount(st.gst)}</td>
                                  <td className="p-3 text-right whitespace-nowrap font-bold">{formatGstAmount(st.total)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {gstReport.rows.some(r => r.source === 'missing') && (
                        <p className="text-[10px] text-red-700">* Delhivery data missing for this shipment, so the order data was used. Please check it in the Delhivery panel.</p>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* Tab: Manual Orders */}
              {activeTab === 'manual_orders' && (
                <div className="flex flex-col gap-6">
                  {/* Top Bar: Title & Add Button */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#3A2E26]/10 pb-4">
                    <div>
                      <h2 className="text-xl font-bold tracking-tight uppercase text-[#3A2E26] font-sans flex items-center gap-2">
                        <FileText className="w-5 h-5 text-[#C97C5D]" />
                        <span>Manual Orders</span>
                      </h2>
                      <p className="text-xs text-[#3A2E26]/60">Manage direct sales & manual orders (Independent section without Delhivery process)</p>
                    </div>

                    <button
                      onClick={() => {
                        setManualOrderForm({
                          customerName: '',
                          customerPhone: '',
                          customerEmail: '',
                          numberOfSoaps: 1,
                          pricePerSoap: 299,
                          totalPrice: 299,
                          paymentMethod: 'COD',
                          saleDateTime: getLocalDatetimeString(),
                          address: '',
                          city: '',
                          state: '',
                          pincode: '',
                          notes: '',
                          status: 'Pending'
                        });
                        setEditingManualOrderId(null);
                        setIsManualOrderModalOpen(true);
                      }}
                      className="px-5 py-2.5 bg-[#C97C5D] hover:bg-[#B36B4C] text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer uppercase tracking-wider border-none"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Manual Order</span>
                    </button>
                  </div>

                  {/* Summary / Stats Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-[#3A2E26]/10 shadow-xs flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[#3A2E26]/5 text-[#3A2E26] flex items-center justify-center shrink-0">
                        <ShoppingBag className="w-6 h-6 text-[#C97C5D]" />
                      </div>
                      <div>
                        <div className="text-2xl font-black text-[#3A2E26] font-sans">{manualOrders.length}</div>
                        <div className="text-xs font-bold text-[#3A2E26]/60 uppercase tracking-wider">Total Manual Orders</div>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-[#3A2E26]/10 shadow-xs flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <DollarSign className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-2xl font-black text-[#3A2E26] font-sans">
                          {formatCurrency(manualOrders.reduce((acc, o) => acc + (parseFloat(o.totalPrice) || 0), 0))}
                        </div>
                        <div className="text-xs font-bold text-[#3A2E26]/60 uppercase tracking-wider">Total Revenue</div>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-[#3A2E26]/10 shadow-xs flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                        <Clock className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-2xl font-black text-[#3A2E26] font-sans">
                          {manualOrders.filter(o => o.status === 'Pending').length}
                        </div>
                        <div className="text-xs font-bold text-[#3A2E26]/60 uppercase tracking-wider">Pending Orders</div>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-[#3A2E26]/10 shadow-xs flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                        <CheckCircle className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-2xl font-black text-[#3A2E26] font-sans">
                          {manualOrders.filter(o => o.status === 'Delivered').length}
                        </div>
                        <div className="text-xs font-bold text-[#3A2E26]/60 uppercase tracking-wider">Delivered Orders</div>
                      </div>
                    </div>
                  </div>

                  {/* Filter & Search Bar */}
                  <div className="bg-white p-4 rounded-2xl border border-[#3A2E26]/10 shadow-xs flex flex-col md:flex-row justify-between items-center gap-4">
                    {/* Status Tabs */}
                    <div className="flex items-center gap-1 bg-[#FDFBF7] p-1 rounded-xl border border-[#3A2E26]/10 w-full md:w-auto">
                      {['all', 'Pending', 'Delivered'].map((st) => (
                        <button
                          key={st}
                          onClick={() => setManualOrderFilter(st)}
                          className={`px-3 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer border-none flex-1 md:flex-initial ${
                            manualOrderFilter === st
                              ? 'bg-[#3A2E26] text-white shadow-xs'
                              : 'text-[#3A2E26]/60 hover:text-[#3A2E26] hover:bg-[#3A2E26]/5'
                          }`}
                        >
                          {st === 'all' ? 'All Orders' : st}
                        </button>
                      ))}
                    </div>

                    {/* Right Controls: Date Filter & Search */}
                    <div className="flex items-center gap-3 w-full md:w-auto flex-col md:flex-row">
                      {/* Date Filter Dropdown */}
                      <div className="relative shrink-0 w-full md:w-auto" ref={dateDropdownRef}>
                        <button
                          type="button"
                          onClick={() => setIsDateDropdownOpen(!isDateDropdownOpen)}
                          className={`w-full md:w-auto flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                            isDateFilterActive
                              ? 'bg-[#7A8B6F]/10 text-[#7A8B6F] border-[#7A8B6F]/40 shadow-sm'
                              : 'bg-[#FDFBF7] text-[#3A2E26]/80 border-[#3A2E26]/10 hover:border-[#3A2E26]/40'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-4 h-4 text-[#7A8B6F]" />
                            <span className="font-semibold text-[#7A8B6F]">
                              {dateFilterLabel}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            {isDateFilterActive && (
                              <span
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOrderDateRange({ startDate: null, endDate: null });
                                  setSelectedOrderDates([]);
                                }}
                                className="p-0.5 hover:bg-gray-200 rounded-full transition-colors"
                                title="Clear date filter"
                              >
                                <X className="w-3.5 h-3.5 text-gray-500 hover:text-gray-800" />
                              </span>
                            )}
                            <ChevronDown className={`w-3.5 h-3.5 text-gray-500 transition-transform ${isDateDropdownOpen ? 'rotate-180' : ''}`} />
                          </div>
                        </button>

                        {isDateDropdownOpen && (
                          <>
                            <div 
                              className="fixed inset-0 z-40" 
                              onClick={() => setIsDateDropdownOpen(false)} 
                            />
                            <div className="absolute right-0 mt-2 w-80 bg-white rounded-3xl shadow-2xl border border-gray-100 z-50 p-4 flex flex-col gap-3 font-sans animate-in fade-in zoom-in-95 duration-150">
                              

                              {/* Selected Summary Badge */}
                              <div className="text-[11px] text-[#3A2E26] font-medium text-center bg-[#7A8B6F]/5 py-2 px-3 rounded-xl border border-[#7A8B6F]/15">
                                {orderDateRange.startDate && orderDateRange.endDate ? (
                                  <span className="text-[#7A8B6F] font-bold">
                                    {formatDateDDMMYYYY(orderDateRange.startDate)} &rarr; {formatDateDDMMYYYY(orderDateRange.endDate)}
                                  </span>
                                ) : orderDateRange.startDate ? (
                                  <span>Select End Date (Start: <strong className="text-[#7A8B6F]">{formatDateDDMMYYYY(orderDateRange.startDate)}</strong>)</span>
                                ) : (
                                  <span>Select Start Date & End Date</span>
                                )}
                              </div>

                              {/* Month Navigation Header */}
                              <div className="flex items-center justify-between px-1 pt-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const d = new Date(calendarViewDate);
                                    d.setMonth(d.getMonth() - 1);
                                    setCalendarViewDate(d);
                                  }}
                                  className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-600 cursor-pointer transition-colors"
                                >
                                  &lt;
                                </button>
                                <div className="font-bold text-sm text-[#3A2E26]">
                                  {calendarViewDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const d = new Date(calendarViewDate);
                                    d.setMonth(d.getMonth() + 1);
                                    setCalendarViewDate(d);
                                  }}
                                  className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-600 cursor-pointer transition-colors"
                                >
                                  &gt;
                                </button>
                              </div>

                              {/* Calendar Grid */}
                              <div>
                                <div className="grid grid-cols-7 text-center mb-1">
                                  {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
                                    <span key={day} className="text-[11px] font-semibold text-gray-400 py-1">
                                      {day}
                                    </span>
                                  ))}
                                </div>

                                <div className="grid grid-cols-7 gap-y-1 text-center">
                                  {getCalendarDays(calendarViewDate.getFullYear(), calendarViewDate.getMonth()).map((cell, idx) => {
                                    const { dateStr, dayNum, isCurrentMonth } = cell;

                                    let isStart = false;
                                    let isEnd = false;
                                    let isInRange = false;

                                    const start = orderDateRange.startDate;
                                    const end = orderDateRange.endDate;

                                    isStart = dateStr === start;
                                    isEnd = dateStr === end;

                                    if (start && end) {
                                      isInRange = dateStr >= start && dateStr <= end;
                                    } else if (start && hoveredDate) {
                                      const min = start < hoveredDate ? start : hoveredDate;
                                      const max = start < hoveredDate ? hoveredDate : start;
                                      isInRange = dateStr >= min && dateStr <= max;
                                    }

                                    const isBetween = isInRange && !isStart && !isEnd;

                                    return (
                                      <button
                                        key={idx}
                                        type="button"
                                        onMouseEnter={() => setHoveredDate(dateStr)}
                                        onMouseLeave={() => setHoveredDate(null)}
                                        onClick={() => {
                                          if (!orderDateRange.startDate || (orderDateRange.startDate && orderDateRange.endDate)) {
                                            setOrderDateRange({ startDate: dateStr, endDate: null });
                                          } else {
                                            if (dateStr < orderDateRange.startDate) {
                                              setOrderDateRange({ startDate: dateStr, endDate: null });
                                            } else {
                                              setOrderDateRange({ ...orderDateRange, endDate: dateStr });
                                            }
                                          }
                                        }}
                                        className={`relative h-8 flex items-center justify-center text-xs font-semibold cursor-pointer transition-all ${
                                          !isCurrentMonth ? 'text-gray-300' : 'text-[#3A2E26]'
                                        } ${
                                          isStart && isEnd
                                            ? 'bg-[#7A8B6F] text-white rounded-xl font-bold shadow-sm z-10'
                                            : isStart
                                            ? 'bg-[#7A8B6F] text-white rounded-l-xl font-bold shadow-sm z-10'
                                            : isEnd
                                            ? 'bg-[#7A8B6F] text-white rounded-r-xl font-bold shadow-sm z-10'
                                            : isBetween
                                            ? 'bg-[#7A8B6F]/15 text-[#3A2E26] font-bold'
                                            : 'hover:bg-gray-100 rounded-xl'
                                        }`}
                                      >
                                        {dayNum}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Footer Actions */}
                              <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-1">
                                {isDateFilterActive ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOrderDateRange({ startDate: null, endDate: null });
                                      setSelectedOrderDates([]);
                                    }}
                                    className="text-[11px] font-bold text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
                                  >
                                    Clear filter
                                  </button>
                                ) : <div />}

                                <button
                                  type="button"
                                  onClick={() => setIsDateDropdownOpen(false)}
                                  className="px-5 py-2 bg-[#3A2E26] hover:bg-[#251D18] text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer ml-auto"
                                >
                                  Done
                                </button>
                              </div>

                            </div>
                          </>
                        )}
                      </div>

                      {/* Search */}
                      <div className="relative w-full md:w-72">
                        <Search className="w-4 h-4 text-[#3A2E26]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="Search name, phone, or order ID..."
                          value={manualOrderSearch}
                          onChange={(e) => setManualOrderSearch(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 bg-[#FDFBF7] border border-[#3A2E26]/10 rounded-xl text-xs font-sans focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>

                      {/* Export Dropdown for Manual Orders */}
                      <div className="relative shrink-0" ref={manualExportDropdownRef}>
                        <button
                          type="button"
                          onClick={() => setIsManualExportDropdownOpen(!isManualExportDropdownOpen)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                            isManualExportDropdownOpen
                              ? 'bg-[#3A2E26] text-white border-[#3A2E26] shadow-sm'
                              : 'bg-white text-[#3A2E26]/80 border-[#3A2E26]/15 hover:border-[#3A2E26]/40'
                          }`}
                        >
                          <Download className="w-3.5 h-3.5 text-[#7A8B6F]" />
                          <span>Export</span>
                          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isManualExportDropdownOpen ? 'rotate-180' : 'text-gray-500'}`} />
                        </button>

                        {isManualExportDropdownOpen && (
                          <>
                            <div 
                              className="fixed inset-0 z-40" 
                              onClick={() => setIsManualExportDropdownOpen(false)} 
                            />
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 p-2 flex flex-col gap-1 font-sans animate-in fade-in zoom-in-95 duration-150">
                              {/* Option 1: PDF */}
                              <button
                                type="button"
                                onClick={() => {
                                  setIsManualExportDropdownOpen(false);
                                  const filtered = manualOrders.filter(o => {
                                    const matchesFilter = manualOrderFilter === 'all' || o.status === manualOrderFilter;
                                    const query = manualOrderSearch.toLowerCase();
                                    const formattedId = formatManualOrderId(o.orderId || o._id);
                                    const matchesSearch = !query ||
                                      formattedId.toLowerCase().includes(query) ||
                                      (o.orderId && o.orderId.toLowerCase().includes(query)) ||
                                      (o.customerName && o.customerName.toLowerCase().includes(query)) ||
                                      (o.customerPhone && o.customerPhone.toLowerCase().includes(query)) ||
                                      (o.customerEmail && o.customerEmail.toLowerCase().includes(query));

                                    let matchesDate = true;
                                    const moDateRaw = o.saleDateTime || o.created_at;
                                    if (dateFilterMode === 'range' && (orderDateRange.startDate || orderDateRange.endDate)) {
                                      if (!moDateRaw) matchesDate = false;
                                      else {
                                        const moDateStr = getYYYYMMDD(moDateRaw);
                                        if (orderDateRange.startDate && moDateStr < orderDateRange.startDate) matchesDate = false;
                                        if (orderDateRange.endDate && moDateStr > orderDateRange.endDate) matchesDate = false;
                                      }
                                    } else if (dateFilterMode === 'multi' && selectedOrderDates.length > 0) {
                                      if (!moDateRaw) matchesDate = false;
                                      else {
                                        const moDateStr = getYYYYMMDD(moDateRaw);
                                        if (!selectedOrderDates.includes(moDateStr)) matchesDate = false;
                                      }
                                    }

                                    return matchesFilter && matchesSearch && matchesDate;
                                  }).map(o => ({
                                    ...o,
                                    orderId: formatManualOrderId(o.orderId || o._id),
                                    isOffline: true
                                  }));

                                  const filterSummary = {
                                    source: 'Manual / Offline',
                                    statuses: manualOrderFilter !== 'all' ? [manualOrderFilter] : [],
                                    dateRange: orderDateRange.startDate && orderDateRange.endDate 
                                      ? `${formatDateDDMMYYYY(orderDateRange.startDate)} - ${formatDateDDMMYYYY(orderDateRange.endDate)}` 
                                      : (orderDateRange.startDate ? `From ${formatDateDDMMYYYY(orderDateRange.startDate)}` : ''),
                                    search: manualOrderSearch
                                  };

                                  exportOrdersToPDF(filtered, filterSummary);
                                  if (showNotification) {
                                    showNotification(`Successfully exported ${filtered.length} manual order(s) to PDF!`, 'success');
                                  }
                                }}
                                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-gray-50 text-[#3A2E26] font-bold text-xs transition-colors cursor-pointer text-left w-full"
                              >
                                <FileText className="w-4 h-4 text-rose-600 shrink-0" />
                                <span>Export to PDF</span>
                              </button>

                              {/* Option 2: Excel */}
                              <button
                                type="button"
                                onClick={() => {
                                  setIsManualExportDropdownOpen(false);
                                  const filtered = manualOrders.filter(o => {
                                    const matchesFilter = manualOrderFilter === 'all' || o.status === manualOrderFilter;
                                    const query = manualOrderSearch.toLowerCase();
                                    const formattedId = formatManualOrderId(o.orderId || o._id);
                                    const matchesSearch = !query ||
                                      formattedId.toLowerCase().includes(query) ||
                                      (o.orderId && o.orderId.toLowerCase().includes(query)) ||
                                      (o.customerName && o.customerName.toLowerCase().includes(query)) ||
                                      (o.customerPhone && o.customerPhone.toLowerCase().includes(query)) ||
                                      (o.customerEmail && o.customerEmail.toLowerCase().includes(query));

                                    let matchesDate = true;
                                    const moDateRaw = o.saleDateTime || o.created_at;
                                    if (dateFilterMode === 'range' && (orderDateRange.startDate || orderDateRange.endDate)) {
                                      if (!moDateRaw) matchesDate = false;
                                      else {
                                        const moDateStr = getYYYYMMDD(moDateRaw);
                                        if (orderDateRange.startDate && moDateStr < orderDateRange.startDate) matchesDate = false;
                                        if (orderDateRange.endDate && moDateStr > orderDateRange.endDate) matchesDate = false;
                                      }
                                    } else if (dateFilterMode === 'multi' && selectedOrderDates.length > 0) {
                                      if (!moDateRaw) matchesDate = false;
                                      else {
                                        const moDateStr = getYYYYMMDD(moDateRaw);
                                        if (!selectedOrderDates.includes(moDateStr)) matchesDate = false;
                                      }
                                    }

                                    return matchesFilter && matchesSearch && matchesDate;
                                  }).map(o => ({
                                    ...o,
                                    orderId: formatManualOrderId(o.orderId || o._id),
                                    isOffline: true
                                  }));

                                  const filterSummary = {
                                    source: 'Manual / Offline',
                                    statuses: manualOrderFilter !== 'all' ? [manualOrderFilter] : [],
                                    dateRange: orderDateRange.startDate && orderDateRange.endDate 
                                      ? `${formatDateDDMMYYYY(orderDateRange.startDate)} - ${formatDateDDMMYYYY(orderDateRange.endDate)}` 
                                      : (orderDateRange.startDate ? `From ${formatDateDDMMYYYY(orderDateRange.startDate)}` : ''),
                                    search: manualOrderSearch
                                  };

                                  exportOrdersToExcel(filtered, filterSummary);
                                  if (showNotification) {
                                    showNotification(`Successfully exported ${filtered.length} manual order(s) to Excel!`, 'success');
                                  }
                                }}
                                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-gray-50 text-[#3A2E26] font-bold text-xs transition-colors cursor-pointer text-left w-full"
                              >
                                <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                                <span>Export to Excel</span>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Orders Table */}
                  <div className="bg-white rounded-2xl border border-[#3A2E26]/10 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-[#FDFBF7] border-b border-[#3A2E26]/10 text-[11px] font-bold uppercase tracking-wider text-[#3A2E26]/60">
                            <th className="p-4 pl-6">ORDER ID</th>
                            <th className="p-4">CUSTOMER INFO</th>
                            <th className="p-4">ITEMS / QTY</th>
                            <th className="p-4">PAYMENT METHOD</th>
                            <th className="p-4">DATE & TIME</th>
                            <th className="p-4 text-center">STATUS</th>
                            <th className="p-4 text-right">TOTAL PRICE</th>
                            <th className="p-4 pr-6 text-right">ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#3A2E26]/5 text-xs font-sans">
                          {(() => {
                            const filtered = manualOrders.filter(o => {
                              const matchesFilter = manualOrderFilter === 'all' || o.status === manualOrderFilter;
                              const query = manualOrderSearch.toLowerCase();
                              const formattedId = formatManualOrderId(o.orderId || o._id);
                              const matchesSearch = !query ||
                                formattedId.toLowerCase().includes(query) ||
                                (o.orderId && o.orderId.toLowerCase().includes(query)) ||
                                (o.customerName && o.customerName.toLowerCase().includes(query)) ||
                                (o.customerPhone && o.customerPhone.toLowerCase().includes(query)) ||
                                (o.customerEmail && o.customerEmail.toLowerCase().includes(query));

                              let matchesDate = true;
                              const moDateRaw = o.saleDateTime || o.created_at;
                              if (dateFilterMode === 'range' && (orderDateRange.startDate || orderDateRange.endDate)) {
                                if (!moDateRaw) matchesDate = false;
                                else {
                                  const moDateStr = getYYYYMMDD(moDateRaw);
                                  if (orderDateRange.startDate && moDateStr < orderDateRange.startDate) matchesDate = false;
                                  if (orderDateRange.endDate && moDateStr > orderDateRange.endDate) matchesDate = false;
                                }
                              } else if (dateFilterMode === 'multi' && selectedOrderDates.length > 0) {
                                if (!moDateRaw) matchesDate = false;
                                else {
                                  const moDateStr = getYYYYMMDD(moDateRaw);
                                  if (!selectedOrderDates.includes(moDateStr)) matchesDate = false;
                                }
                              }

                              return matchesFilter && matchesSearch && matchesDate;
                            });

                            if (filtered.length === 0) {
                              return (
                                <tr>
                                  <td colSpan={8} className="p-12 text-center text-[#3A2E26]/50 font-sans">
                                    <FileText className="w-10 h-10 mx-auto mb-2 text-[#3A2E26]/20" />
                                    No manual orders found matching your criteria.
                                  </td>
                                </tr>
                              );
                            }

                            return filtered.map((order) => {
                              const formattedId = formatManualOrderId(order.orderId || order._id);
                              const statusVal = order.status || 'Pending';
                              return (
                                <tr key={order.orderId || order._id} className="hover:bg-[#FDFBF7]/60 transition-colors">
                                  <td className="p-4 pl-6 font-mono font-bold text-[#3A2E26] whitespace-nowrap">
                                    {formattedId}
                                  </td>
                                  <td className="p-4">
                                    <div className="font-bold text-[#3A2E26]">{order.customerName}</div>
                                    <div className="text-[11px] text-[#3A2E26]/60 flex items-center gap-1 mt-0.5">
                                      <Phone className="w-3 h-3 text-[#C97C5D]" />
                                      <span>{order.customerPhone}</span>
                                    </div>
                                    {order.customerEmail && (
                                      <div className="text-[10px] text-[#3A2E26]/40">{order.customerEmail}</div>
                                    )}
                                  </td>
                                  <td className="p-4">
                                    <div className="font-bold text-[#3A2E26]">{order.numberOfSoaps || 1} Bar(s)</div>
                                    <div className="text-[11px] text-[#3A2E26]/60">₹{order.pricePerSoap || 299} per soap</div>
                                  </td>
                                  <td className="p-4">
                                    <span className="inline-block px-3 py-1 bg-[#3A2E26]/5 text-[#3A2E26]/90 rounded-full text-[10px] font-black uppercase tracking-wider border border-[#3A2E26]/10 font-sans">
                                      {formatPaymentMethodShort(order.paymentMethod)}
                                    </span>
                                  </td>
                                  <td className="p-4 text-[11px] text-[#3A2E26]/75 whitespace-nowrap">
                                    {formatDate(order.saleDateTime || order.created_at)}
                                  </td>
                                  <td className="p-4 text-center">
                                    <div className="inline-flex items-center bg-[#FDFBF7] p-1 rounded-full border border-[#3A2E26]/15 shadow-2xs font-sans">
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateManualOrderStatus(order.orderId || order._id, 'Pending')}
                                        className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer border-none font-sans ${
                                          statusVal === 'Pending'
                                            ? 'bg-amber-100/90 text-amber-900 border border-amber-400 shadow-2xs'
                                            : 'text-[#3A2E26]/50 hover:text-[#3A2E26]'
                                        }`}
                                      >
                                        Pending
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateManualOrderStatus(order.orderId || order._id, 'Delivered')}
                                        className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer border-none font-sans ${
                                          statusVal === 'Delivered'
                                            ? 'bg-emerald-100/90 text-emerald-900 border border-emerald-400 shadow-2xs'
                                            : 'text-[#3A2E26]/50 hover:text-[#3A2E26]'
                                        }`}
                                      >
                                        Delivered
                                      </button>
                                    </div>
                                  </td>
                                  <td className="p-4 text-right font-bold text-sm text-[#3A2E26] whitespace-nowrap">
                                    {formatCurrency(order.totalPrice)}
                                  </td>
                                  <td className="p-4 pr-6 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                      <button
                                        onClick={() => setViewingManualOrder(order)}
                                        title="View Details"
                                        className="p-2 bg-[#3A2E26]/5 hover:bg-[#3A2E26]/10 text-[#3A2E26] rounded-xl transition-colors cursor-pointer border-none"
                                      >
                                        <Eye className="w-4 h-4" />
                                      </button>
                                      {order.status !== 'Delivered' && (
                                        <button
                                          onClick={() => handleEditManualOrder(order)}
                                          title="Edit Order"
                                          className="p-2 bg-[#C97C5D]/10 hover:bg-[#C97C5D]/20 text-[#C97C5D] rounded-xl transition-colors cursor-pointer border-none"
                                        >
                                          <Edit className="w-4 h-4" />
                                        </button>
                                      )}
                                      <button
                                        onClick={() => handleDeleteManualOrder(order.orderId || order._id)}
                                        title="Delete Order"
                                        className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors cursor-pointer border-none"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            });
                          })()}
                        </tbody>
                      </table>
                    </div>
                    {/* Pagination Bar */}
                    {ordersTotal > 0 && (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-[#3A2E26]/10 bg-[#3A2E26]/[0.02] text-xs">
                        <div className="flex items-center gap-3 text-[#3A2E26]/70 font-semibold">
                          <span>
                            Showing {((ordersPage - 1) * ordersPerPage) + 1}–{Math.min(ordersPage * ordersPerPage, ordersTotal)} of {ordersTotal} orders
                          </span>
                          <select
                            value={ordersPerPage}
                            onChange={(e) => {
                              const nextLimit = Number(e.target.value);
                              setOrdersPerPage(nextLimit);
                              setOrdersPage(1);
                            }}
                            className="bg-white border border-[#3A2E26]/15 rounded-lg px-2 py-1 text-xs font-bold text-[#3A2E26] cursor-pointer outline-none"
                          >
                            <option value={25}>25 / page</option>
                            <option value={50}>50 / page</option>
                            <option value={100}>100 / page</option>
                          </select>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={ordersPage <= 1 || ordersLoading}
                            onClick={() => fetchPaginatedOrders(ordersPage - 1, ordersPerPage)}
                            className="px-3 py-1.5 rounded-lg border border-[#3A2E26]/15 bg-white text-[#3A2E26] font-bold disabled:opacity-40 hover:bg-[#3A2E26]/5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                          >
                            Prev
                          </button>
                          {Array.from({ length: ordersTotalPages }, (_, i) => i + 1)
                            .filter(p => p === 1 || p === ordersTotalPages || Math.abs(p - ordersPage) <= 1)
                            .reduce((acc, p, idx, arr) => {
                              if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
                              acc.push(p);
                              return acc;
                            }, [])
                            .map((item, idx) =>
                              item === '...' ? (
                                <span key={`ellipsis-${idx}`} className="px-2 text-[#3A2E26]/40 font-bold">...</span>
                              ) : (
                                <button
                                  key={item}
                                  type="button"
                                  disabled={ordersLoading}
                                  onClick={() => fetchPaginatedOrders(item, ordersPerPage)}
                                  className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer border ${
                                    ordersPage === item
                                      ? 'bg-[#3A2E26] text-white border-[#3A2E26]'
                                      : 'bg-white text-[#3A2E26] border-[#3A2E26]/15 hover:bg-[#3A2E26]/5'
                                  }`}
                                >
                                  {item}
                                </button>
                              )
                            )}
                          <button
                            type="button"
                            disabled={ordersPage >= ordersTotalPages || ordersLoading}
                            onClick={() => fetchPaginatedOrders(ordersPage + 1, ordersPerPage)}
                            className="px-3 py-1.5 rounded-lg border border-[#3A2E26]/15 bg-white text-[#3A2E26] font-bold disabled:opacity-40 hover:bg-[#3A2E26]/5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tab 3: Customers */}
              {activeTab === 'customers' && (
                <div className="flex flex-col gap-6">
                  {/* Title & Filter Bar */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#3A2E26]/10 pb-4">
                    <div>
                      <h2 className="text-xl font-bold tracking-tight uppercase text-[#3A2E26] font-sans">Customer Accounts</h2>
                      <p className="text-xs text-[#3A2E26]/60">Explore registered user accounts and admin details</p>
                    </div>
                    {/* Search Bar */}
                    <div className="relative w-full sm:w-80">
                      <Search className="w-4 h-4 text-[#3A2E26]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input 
                        type="text"
                        placeholder="Search name, email, or mobile..."
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#3A2E26]/10 rounded-2xl text-xs focus:outline-none focus:border-[#3A2E26] focus:ring-1 focus:ring-[#3A2E26]/20 transition-all font-medium"
                      />
                    </div>
                  </div>

                  {/* Customers Data Table */}
                  <div className="bg-white rounded-3xl border border-[#3A2E26]/10 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-[#3A2E26]/5 border-b border-[#3A2E26]/10 text-[10px] font-bold uppercase tracking-widest text-[#3A2E26]/60">
                            <th className="p-4 pl-6">Customer Name</th>
                            <th className="p-4">Email Address</th>
                            <th className="p-4">Mobile Number</th>
                            <th className="p-4">Role status</th>
                            <th className="p-4 pr-6">Account Created</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#3A2E26]/10 text-xs">
                          {filteredCustomers.length === 0 ? (
                            <tr>
                              <td colSpan="5" className="p-8 text-center text-[#3A2E26]/50">
                                No matching customer accounts located.
                              </td>
                            </tr>
                          ) : (
                            filteredCustomers.map((customer) => (
                              <tr key={customer.id} className="hover:bg-[#3A2E26]/5 transition-colors">
                                <td className="p-4 pl-6 font-bold text-[#3A2E26] flex items-center gap-2.5">
                                  <div className="w-8 h-8 rounded-2xl bg-gradient-to-tr from-[#3A2E26] to-[#5A4E46] text-white flex items-center justify-center font-bold text-[10px] uppercase shadow-sm">
                                    {customer.name?.slice(0, 2) || 'M'}
                                  </div>
                                  <span>{customer.name || 'Anonymous Member'}</span>
                                </td>
                                <td className="p-4 font-semibold text-[#3A2E26]/80">{customer.email || 'N/A'}</td>
                                <td className="p-4 font-semibold text-[#3A2E26]/80">{customer.mobile || 'N/A'}</td>
                                <td className="p-4">
                                  {customer.is_admin ? (
                                    <span className="inline-block px-2.5 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded-full text-[10px] font-bold">
                                      Administrator
                                    </span>
                                  ) : (
                                    <span className="inline-block px-2.5 py-0.5 bg-[#3A2E26]/5 text-[#3A2E26]/75 border border-[#3A2E26]/10 rounded-full text-[10px] font-bold">
                                      Customer
                                    </span>
                                  )}
                                </td>
                                <td className="p-4 pr-6 text-[10px] font-semibold text-[#3A2E26]/75">{formatDate(customer.created_at)}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                    {/* Pagination Bar */}
                    {ordersTotal > 0 && (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-[#3A2E26]/10 bg-[#3A2E26]/[0.02] text-xs">
                        <div className="flex items-center gap-3 text-[#3A2E26]/70 font-semibold">
                          <span>
                            Showing {((ordersPage - 1) * ordersPerPage) + 1}–{Math.min(ordersPage * ordersPerPage, ordersTotal)} of {ordersTotal} orders
                          </span>
                          <select
                            value={ordersPerPage}
                            onChange={(e) => {
                              const nextLimit = Number(e.target.value);
                              setOrdersPerPage(nextLimit);
                              setOrdersPage(1);
                            }}
                            className="bg-white border border-[#3A2E26]/15 rounded-lg px-2 py-1 text-xs font-bold text-[#3A2E26] cursor-pointer outline-none"
                          >
                            <option value={25}>25 / page</option>
                            <option value={50}>50 / page</option>
                            <option value={100}>100 / page</option>
                          </select>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={ordersPage <= 1 || ordersLoading}
                            onClick={() => fetchPaginatedOrders(ordersPage - 1, ordersPerPage)}
                            className="px-3 py-1.5 rounded-lg border border-[#3A2E26]/15 bg-white text-[#3A2E26] font-bold disabled:opacity-40 hover:bg-[#3A2E26]/5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                          >
                            Prev
                          </button>
                          {Array.from({ length: ordersTotalPages }, (_, i) => i + 1)
                            .filter(p => p === 1 || p === ordersTotalPages || Math.abs(p - ordersPage) <= 1)
                            .reduce((acc, p, idx, arr) => {
                              if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
                              acc.push(p);
                              return acc;
                            }, [])
                            .map((item, idx) =>
                              item === '...' ? (
                                <span key={`ellipsis-${idx}`} className="px-2 text-[#3A2E26]/40 font-bold">...</span>
                              ) : (
                                <button
                                  key={item}
                                  type="button"
                                  disabled={ordersLoading}
                                  onClick={() => fetchPaginatedOrders(item, ordersPerPage)}
                                  className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer border ${
                                    ordersPage === item
                                      ? 'bg-[#3A2E26] text-white border-[#3A2E26]'
                                      : 'bg-white text-[#3A2E26] border-[#3A2E26]/15 hover:bg-[#3A2E26]/5'
                                  }`}
                                >
                                  {item}
                                </button>
                              )
                            )}
                          <button
                            type="button"
                            disabled={ordersPage >= ordersTotalPages || ordersLoading}
                            onClick={() => fetchPaginatedOrders(ordersPage + 1, ordersPerPage)}
                            className="px-3 py-1.5 rounded-lg border border-[#3A2E26]/15 bg-white text-[#3A2E26] font-bold disabled:opacity-40 hover:bg-[#3A2E26]/5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'cart-tracking' && (
                <div className="flex flex-col gap-6 animate-fadeIn">
                  {/* Title & Filter Bar */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#3A2E26]/10 pb-4">
                    <div>
                      <h2 className="text-xl font-bold tracking-tight uppercase text-[#3A2E26] font-sans">Active Cart Tracking</h2>
                      <p className="text-xs text-[#3A2E26]/60">Track items currently in customer carts and identify abandoned checkouts</p>
                    </div>
                    {/* Search Bar */}
                    <div className="relative w-full sm:w-80">
                      <Search className="w-4 h-4 text-[#3A2E26]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input 
                        type="text"
                        placeholder="Search customer name, email, or mobile..."
                        value={activeCartsSearch}
                        onChange={(e) => setActiveCartsSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#3A2E26]/10 rounded-2xl text-xs focus:outline-none focus:border-[#3A2E26] focus:ring-1 focus:ring-[#3A2E26]/20 transition-all font-medium"
                      />
                    </div>
                  </div>

                  {/* Summary Metric Cards */}
                  {(() => {
                    const totalCarts = activeCarts.length;
                    const totalValue = activeCarts.reduce((sum, c) => {
                      const cartSum = c.cart?.reduce((s, item) => s + (parseFloat(item.totalPrice) || 0), 0) || 0;
                      return sum + cartSum;
                    }, 0);
                    const avgValue = totalCarts > 0 ? totalValue / totalCarts : 0;

                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-3xl border border-[#3A2E26]/10 shadow-sm flex items-center gap-5 hover:shadow-md transition-all duration-300">
                          <div className="w-12 h-12 rounded-2xl bg-[#7A8B6F]/10 text-[#7A8B6F] flex items-center justify-center shrink-0">
                            <ShoppingCart className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-[#3A2E26]/50 uppercase tracking-widest">Active Carts</p>
                            <h3 className="text-xl font-bold tracking-tight text-[#3A2E26] mt-1">{totalCarts}</h3>
                          </div>
                        </div>

                        <div className="bg-white p-6 rounded-3xl border border-[#3A2E26]/10 shadow-sm flex items-center gap-5 hover:shadow-md transition-all duration-300">
                          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                            <DollarSign className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-[#3A2E26]/50 uppercase tracking-widest">Potential Revenue</p>
                            <h3 className="text-xl font-bold tracking-tight text-[#3A2E26] mt-1">{formatCurrency(totalValue)}</h3>
                          </div>
                        </div>

                        <div className="bg-white p-6 rounded-3xl border border-[#3A2E26]/10 shadow-sm flex items-center gap-5 hover:shadow-md transition-all duration-300">
                          <div className="w-12 h-12 rounded-2xl bg-[#C97C5D]/10 text-[#C97C5D] flex items-center justify-center shrink-0">
                            <TrendingUp className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-[#3A2E26]/50 uppercase tracking-widest">Average Cart Value</p>
                            <h3 className="text-xl font-bold tracking-tight text-[#3A2E26] mt-1">{formatCurrency(avgValue)}</h3>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Active Carts List */}
                  <div className="space-y-4">
                    {(() => {
                      const filtered = activeCarts.filter(c => {
                        const term = activeCartsSearch.toLowerCase();
                        return (
                          c.name?.toLowerCase().includes(term) ||
                          c.email?.toLowerCase().includes(term) ||
                          c.mobile?.toLowerCase().includes(term)
                        );
                      });

                      if (filtered.length === 0) {
                        return (
                          <div className="bg-white rounded-3xl p-12 text-center border border-[#3A2E26]/10 text-[#3A2E26]/50 shadow-sm">
                            <ShoppingCart className="w-12 h-12 text-[#3A2E26]/20 mx-auto mb-3" />
                            <p className="font-bold text-sm">No active customer carts found</p>
                            <p className="text-xs text-gray-400 mt-1">Carts will appear here when registered customers add products on the storefront.</p>
                          </div>
                        );
                      }

                      return filtered.map((c) => {
                        const cartTotal = c.cart?.reduce((s, item) => s + (parseFloat(item.totalPrice) || 0), 0) || 0;
                        const isNewCustomer = c.order_count === 0;

                        return (
                          <div key={c.id} className="bg-white rounded-3xl border border-[#3A2E26]/10 shadow-sm overflow-hidden hover:shadow-md transition-all duration-300 p-6 flex flex-col gap-4">
                            
                            {/* Customer Profile Summary */}
                            <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#7A8B6F] to-[#68785c] text-white flex items-center justify-center font-bold text-xs uppercase shadow-sm shrink-0">
                                  {c.name?.slice(0, 2) || 'GC'}
                                </div>
                                <div>
                                  <div className="font-bold text-base text-[#3A2E26] flex flex-wrap items-center gap-2">
                                    <span>{c.name || 'Anonymous Customer'}</span>
                                    {isNewCustomer ? (
                                      <span className="inline-block px-2.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-[9px] font-bold uppercase tracking-wider">
                                        New Customer
                                      </span>
                                    ) : (
                                      <span className="inline-block px-2.5 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded-full text-[9px] font-bold uppercase tracking-wider">
                                        Repeat Buyer ({c.order_count} Orders)
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs text-[#3A2E26]/60 flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-1 mt-1 font-semibold">
                                    {c.email && <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-[#C97C5D]" /> {c.email}</span>}
                                    {c.mobile && <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-[#C97C5D]" /> {c.mobile}</span>}
                                    <span className="flex items-center gap-1 text-[10px] text-gray-400 font-normal">
                                      <Clock className="w-3 h-3 text-[#7A8B6F]" /> Updated: {c.cart_updated_at ? formatDate(c.cart_updated_at) : 'N/A'}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Cart Value Box */}
                              <div className="bg-[#FDFBF7] border border-[#E6D5C3]/40 rounded-2xl p-4 min-w-[12rem] flex flex-row md:flex-col justify-between self-stretch md:self-auto gap-3">
                                <div className="flex justify-between items-center md:gap-8">
                                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#3A2E26]/40">Items</span>
                                  <span className="bg-[#7A8B6F]/15 text-[#7A8B6F] text-xs font-bold px-2 py-0.5 rounded-md">
                                    {c.cart?.reduce((acc, item) => acc + item.quantity, 0) || 0} bars
                                  </span>
                                </div>
                                <div className="flex justify-between items-end md:gap-8">
                                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#3A2E26]/40">Value</span>
                                  <span className="text-lg font-extrabold text-[#3A2E26]">{formatCurrency(cartTotal)}</span>
                                </div>
                              </div>
                            </div>

                            {/* Cart Items List */}
                            <div className="border-t border-[#3A2E26]/5 pt-4">
                              <div className="text-[10px] font-bold uppercase tracking-widest text-[#3A2E26]/40 mb-3">Cart Contents</div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {c.cart?.map((item, idx) => (
                                  <div key={idx} className="flex items-center gap-3 bg-[#FDFBF7] p-2.5 rounded-2xl border border-[#3A2E26]/10 text-xs shadow-xs hover:border-[#3A2E26]/20 transition-all">
                                    <img 
                                      src={item.image || '/images/pack-single.png'} 
                                      alt={item.title} 
                                      className="w-10 h-10 object-cover rounded-xl border border-[#3A2E26]/10"
                                      onError={(e) => { e.target.src = '/images/pack-single.png'; }}
                                    />
                                    <div className="flex-1 min-w-0">
                                      <div className="font-bold text-[#3A2E26] truncate">{item.title}</div>
                                      <div className="text-[10px] text-gray-400 mt-0.5 flex justify-between items-center">
                                        <span>Qty: <span className="font-bold text-[#3A2E26]">{item.quantity}</span></span>
                                        <span className="font-bold text-[#7A8B6F]">{formatCurrency(item.totalPrice)}</span>
                                      </div>
                                      {item.isSubscription && (
                                        <span className="inline-block mt-1 text-[8px] font-bold text-[#7A8B6F] bg-[#7A8B6F]/10 px-1.5 py-0.5 rounded-md">
                                          Subscription ({item.frequency})
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              )}

              {activeTab === 'products' && (
                <div className="flex flex-col md:flex-row gap-6 animate-fadeIn items-start">
                  <div className="flex-1 min-w-0 w-full space-y-6">
                    {isProductModalOpen ? (
                      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6D5C3]/40 shadow-sm relative space-y-4">
                        <button
                          type="button"
                          onClick={() => setIsProductModalOpen(false)}
                          className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7A8B6F] hover:underline cursor-pointer border-none bg-transparent"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>Back to Inventory</span>
                        </button>
                        
                        <h3 className="text-xl font-bold mb-2 text-[#3A2E26]">
                          {editingProduct ? 'Edit Product Pack Size' : 'Add New Product Pack'}
                        </h3>
                        <p className="text-xs text-[#3A2E26]/60 mb-6 font-medium">Define pricing, counts, default stock, and images for user selection.</p>

                        <form onSubmit={handleSaveProduct} className="space-y-4">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Product ID</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. single, pack-4"
                              disabled={!!editingProduct}
                              value={productForm.id}
                              onChange={(e) => setProductForm({ ...productForm, id: e.target.value })}
                              className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] disabled:opacity-50 font-medium"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Product Title</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Single Soap Bar (75g), Pack of 4"
                              value={productForm.title}
                              onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                              className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-medium"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Soap Count</label>
                              <input
                                type="number"
                                required
                                min="1"
                                value={productForm.count}
                                onChange={(e) => {
                                  const newCount = Math.max(1, parseInt(e.target.value) || 1);
                                  const currentSingle = baseSinglePrice;
                                  setProductForm({ 
                                    ...productForm, 
                                    count: newCount,
                                    basePrice: (currentSingle * newCount).toFixed(2)
                                  });
                                }}
                                className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-medium"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Actual Price / MRP (₹)</label>
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="Optional – shown with strike-through"
                                value={productForm.mrp}
                                onChange={(e) => setProductForm({ ...productForm, mrp: e.target.value })}
                                className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-medium"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Discount (%)</label>
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={calculatedDiscountPct !== undefined ? calculatedDiscountPct : ''}
                                onChange={(e) => {
                                  const newDisc = e.target.value === '' ? '' : (parseFloat(e.target.value) || 0);
                                  const updatedPrice = (discountReferencePrice * (1 - (newDisc === '' ? 0 : newDisc) / 100)).toFixed(2);
                                  setProductForm({
                                    ...productForm,
                                    basePrice: updatedPrice
                                  });
                                }}
                                className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-medium"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Discount Price / Selling (₹)</label>
                              <input
                                type="number"
                                required
                                min="0.01"
                                step="0.01"
                                value={productForm.basePrice}
                                onChange={(e) => setProductForm({ ...productForm, basePrice: e.target.value })}
                                className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-medium"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Stock Quantity</label>
                              <input
                                type="number"
                                required
                                min="0"
                                value={productForm.stock}
                                onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                                className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-medium"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Promo Savings Badge</label>
                              <input
                                type="text"
                                placeholder="e.g. Save 15% (Optional)"
                                value={productForm.savingsBadge}
                                onChange={(e) => setProductForm({ ...productForm, savingsBadge: e.target.value })}
                                className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-medium"
                              />
                            </div>
                          </div>

                          <div>
                            <ImageUploader
                              label="Product Image"
                              value={productForm.image}
                              onChange={(url) => setProductForm({ ...productForm, image: url })}
                              showNotification={showNotification}
                              isSaving={saving}
                              setIsSaving={setSaving}
                            />
                          </div>

                          <div className="flex flex-col gap-3 py-3 border-t border-b border-[#E6D5C3]/20">
                            <div className="flex gap-6">
                              <label className="flex items-center gap-2 text-sm font-semibold text-[#3A2E26] cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={productForm.popular}
                                  onChange={(e) => setProductForm({ ...productForm, popular: e.target.checked })}
                                  className="w-4 h-4 text-[#7A8B6F] border-gray-300 rounded focus:ring-[#7A8B6F]"
                                />
                                <span>Mark as Most Popular</span>
                              </label>
                              <label className="flex items-center gap-2 text-sm font-semibold text-[#3A2E26] cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={productForm.bestValue}
                                  onChange={(e) => setProductForm({ ...productForm, bestValue: e.target.checked })}
                                  className="w-4 h-4 text-[#C97C5D] border-gray-300 rounded focus:ring-[#C97C5D]"
                                />
                                <span>Mark as Best Value</span>
                              </label>
                            </div>
                            <label className="flex items-center gap-2 text-sm font-semibold text-[#3A2E26] cursor-pointer">
                              <input
                                type="checkbox"
                                checked={productForm.defaultSelected}
                                onChange={(e) => setProductForm({ ...productForm, defaultSelected: e.target.checked })}
                                className="w-4 h-4 text-[#C97C5D] border-gray-300 rounded focus:ring-[#C97C5D]"
                              />
                              <span>Selected by Default on website (only one product)</span>
                            </label>
                            <label className="flex items-center gap-2 text-sm font-semibold text-[#3A2E26] cursor-pointer">
                              <input
                                type="checkbox"
                                checked={productForm.active}
                                onChange={(e) => setProductForm({ ...productForm, active: e.target.checked })}
                                className="w-4 h-4 text-[#7A8B6F] border-gray-300 rounded focus:ring-[#7A8B6F]"
                              />
                              <span>Product status is Active (Visible on live website)</span>
                            </label>
                          </div>

                          <div className="flex justify-end gap-3 pt-4">
                            <button
                              type="button"
                              onClick={() => setIsProductModalOpen(false)}
                              className="px-5 py-2.5 border border-[#E6D5C3] hover:bg-gray-50 text-[#3A2E26] font-bold text-sm rounded-2xl transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={saving}
                              className="px-5 py-2.5 bg-[#3A2E26] hover:bg-[#2A201A] text-white font-bold text-sm rounded-2xl shadow-sm transition-colors cursor-pointer flex items-center justify-center min-w-[5rem]"
                            >
                              {saving ? 'Saving...' : 'Save Product'}
                            </button>
                          </div>
                        </form>
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#3A2E26]/10 pb-4">
                          <div>
                            <h2 className="text-xl font-bold tracking-tight uppercase text-[#3A2E26] font-sans">Product Inventory</h2>
                            <p className="text-xs text-[#3A2E26]/60">Add, edit, or remove soap pack options and manage stock levels</p>
                          </div>
                          <div className="flex items-center gap-3 w-full sm:w-auto">
                            <div className="relative w-full sm:w-64">
                              <Search className="w-4 h-4 text-[#3A2E26]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                              <input 
                                type="text"
                                placeholder="Search products..."
                                value={productSearch}
                                onChange={(e) => setProductSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-white border border-[#3A2E26]/10 rounded-2xl text-xs focus:outline-none focus:border-[#3A2E26] transition-all font-medium"
                              />
                            </div>
                            <button
                              onClick={handleOpenAddProduct}
                              className="flex items-center gap-1.5 px-4 py-2 bg-[#7A8B6F] hover:bg-black text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-sm shrink-0 cursor-pointer"
                            >
                              <Plus className="w-4 h-4" />
                              <span>Add Product</span>
                            </button>
                          </div>
                        </div>

                        <div className="bg-[#FDFBF7] p-5 rounded-3xl border border-[#E6D5C3]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <h4 className="text-xs font-bold text-[#3A2E26] uppercase tracking-wider">Base Price of 1 Soap Bar</h4>
                            <p className="text-[11px] text-[#3A2E26]/60 font-medium">Define the pricing of a single bar. All other pack prices will automatically recalculate and update based on this value.</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-sm font-bold text-[#3A2E26]">₹</span>
                            <input
                              type="number"
                              min="1"
                              step="1"
                              value={globalBasePrice}
                              onChange={(e) => setGlobalBasePrice(e.target.value)}
                              className="w-24 px-3 py-1.5 bg-white border border-[#3A2E26]/10 rounded-xl text-sm font-bold text-center focus:outline-none focus:border-[#3A2E26]"
                            />
                            <button
                              onClick={handleUpdateGlobalBasePrice}
                              disabled={saving}
                              className="px-4 py-2 bg-[#7A8B6F] hover:bg-[#3A2E26] text-white rounded-xl font-bold text-[10px] uppercase tracking-wider transition-all duration-200 shadow-sm cursor-pointer shrink-0"
                            >
                              {saving ? 'Updating...' : 'Update All Prices'}
                            </button>
                          </div>
                        </div>

                        {(() => {
                          const lowStockList = products.filter(p => p.stock !== undefined && p.stock <= 10);
                          if (lowStockList.length > 0) {
                            return (
                              <div className="bg-red-50 border border-red-200 rounded-3xl p-4 flex items-center gap-3 text-xs text-red-800 font-semibold animate-pulse">
                                <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                                <div>
                                  Inventory Warning: There are {lowStockList.length} product(s) with low or out of stock levels (10 or fewer bars left). Please restock soon.
                                </div>
                              </div>
                            );
                          }
                          return null;
                        })()}

                        <div className="bg-white rounded-3xl border border-[#3A2E26]/10 shadow-sm overflow-hidden">
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                              <thead>
                                <tr className="bg-[#3A2E26]/5 border-b border-[#3A2E26]/10 text-[10px] font-bold uppercase tracking-widest text-[#3A2E26]/60">
                                  <th className="p-4 pl-6">Product Details</th>
                                  <th className="p-4">Size Count</th>
                                  <th className="p-4">Pack Price</th>
                                  <th className="p-4">Promo Badges</th>
                                  <th className="p-4">Stock Status</th>
                                  <th className="p-4">Status</th>
                                  <th className="p-4 pr-6 text-right">Actions</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#3A2E26]/10 text-xs">
                                {filteredProducts.length === 0 ? (
                                  <tr>
                                    <td colSpan="7" className="p-8 text-center text-[#3A2E26]/50">
                                      No product pack records located. Click "Add Product" to create one.
                                    </td>
                                  </tr>
                                ) : (
                                  filteredProducts.map((p) => {
                                    const isLowStock = p.stock !== undefined && p.stock > 0 && p.stock <= 10;
                                    const isOut = p.stock !== undefined && p.stock <= 0;
                                    return (
                                      <tr key={p.id} className="hover:bg-[#3A2E26]/5 transition-colors">
                                        <td className="p-4 pl-6 align-middle font-bold text-[#3A2E26]">
                                          <div className="flex items-center gap-3">
                                            <img 
                                              src={p.image || '/images/pack-single.png'} 
                                              alt={p.title} 
                                              className="w-12 h-12 object-cover rounded-xl border border-[#3A2E26]/10"
                                              onError={(e) => { e.target.src = '/images/pack-single.png'; }}
                                            />
                                            <div className="flex flex-col">
                                              <span>{p.title}</span>
                                              <span className="text-[10px] text-gray-400 font-mono tracking-wider">ID: {p.id}</span>
                                            </div>
                                          </div>
                                        </td>
                                        <td className="p-4 align-middle font-semibold text-[#3A2E26]/80">{p.count} {p.count === 1 ? 'bar' : 'bars'}</td>
                                        <td className="p-4 align-middle font-bold text-[#7A8B6F]">
                                          {formatCurrency(p.basePrice)}
                                          {parseFloat(p.mrp) > p.basePrice && (
                                            <span className="block text-[13px] font-semibold text-gray-600 line-through">{formatCurrency(p.mrp)}</span>
                                          )}
                                        </td>
                                        <td className="p-4 align-middle">
                                          <div className="flex flex-wrap gap-1">
                                            {p.savingsBadge && (
                                              <span className="px-2.5 py-0.5 bg-[#C97C5D]/10 text-[#C97C5D] border border-[#C97C5D]/20 rounded-md text-[9px] font-bold uppercase tracking-wider">{p.savingsBadge}</span>
                                            )}
                                            {p.popular && (
                                              <span className="px-2.5 py-0.5 bg-[#7A8B6F]/10 text-[#7A8B6F] border border-[#7A8B6F]/20 rounded-md text-[9px] font-bold uppercase tracking-wider">Popular</span>
                                            )}
                                            {p.bestValue && (
                                              <span className="px-2.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-md text-[9px] font-bold uppercase tracking-wider">Best Value</span>
                                            )}
                                            {p.defaultSelected && (
                                              <span className="px-2.5 py-0.5 bg-blue-50 text-blue-800 border border-blue-200 rounded-md text-[9px] font-bold uppercase tracking-wider">Default</span>
                                            )}
                                          </div>
                                        </td>
                                        <td className="p-4 align-middle">
                                          {isOut ? (
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded-full text-[10px] font-bold animate-pulse">
                                              <AlertCircle className="w-3 h-3" /> Out of Stock
                                            </span>
                                          ) : isLowStock ? (
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#C97C5D]/10 text-[#C97C5D] border border-[#C97C5D]/20 rounded-full text-[10px] font-bold">
                                              <AlertCircle className="w-3 h-3" /> Low Stock ({p.stock})
                                            </span>
                                          ) : (
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-green-50 text-green-700 border border-green-200 rounded-full text-[10px] font-bold">
                                              In Stock ({p.stock})
                                            </span>
                                          )}
                                        </td>
                                        <td className="p-4 align-middle">
                                          <button
                                            type="button"
                                            onClick={() => handleToggleProductActive(p)}
                                            className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                              p.active !== false ? 'bg-[#7A8B6F]' : 'bg-gray-200'
                                            }`}
                                            title={p.active !== false ? "Click to Deactivate" : "Click to Activate"}
                                          >
                                            <span
                                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                                                p.active !== false ? 'translate-x-5' : 'translate-x-0'
                                              }`}
                                            />
                                          </button>
                                        </td>
                                        <td className="p-4 pr-6 align-middle text-right">
                                          <div className="flex justify-end items-center gap-2">
                                            <button
                                              onClick={() => handleOpenEditProduct(p)}
                                              className="p-1.5 text-gray-500 hover:text-[#3A2E26] hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                                              title="Edit Product"
                                            >
                                              <Edit className="w-4 h-4" />
                                            </button>
                                            <button
                                              onClick={() => handleDeleteProduct(p.id)}
                                              className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                              title="Delete Product"
                                            >
                                              <Trash2 className="w-4 h-4" />
                                            </button>
                                          </div>
                                        </td>
                                      </tr>
                                    );
                                  })
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  {isProductModalOpen && renderStorefrontPreview('products')}
                </div>
              )}

              {activeTab === 'coupons' && (
                <div className="flex flex-col md:flex-row gap-6 animate-fadeIn items-start">
                  <div className="flex-1 min-w-0 w-full space-y-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#3A2E26]/10 pb-4">
                      <div>
                        <h2 className="text-xl font-bold tracking-tight uppercase text-[#3A2E26] font-sans">Coupons & Offer Discounts</h2>
                        <p className="text-xs text-[#3A2E26]/60">Maintain promo codes and update customer discount percentages</p>
                      </div>
                      <div className="flex items-center gap-3 w-full sm:w-auto">
                        <div className="relative w-full sm:w-64">
                          <Search className="w-4 h-4 text-[#3A2E26]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input 
                            type="text"
                            placeholder="Search coupons..."
                            value={couponSearch}
                            onChange={(e) => setCouponSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-white border border-[#3A2E26]/10 rounded-2xl text-xs focus:outline-none focus:border-[#3A2E26] transition-colors font-medium"
                          />
                        </div>
                        <button
                          onClick={handleOpenAddCoupon}
                          className="flex items-center gap-1.5 px-4 py-2 bg-[#7A8B6F] hover:bg-black text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-sm shrink-0 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add Coupon</span>
                        </button>
                      </div>
                    </div>

                    <div className="bg-white rounded-3xl border border-[#3A2E26]/10 shadow-sm overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-[#3A2E26]/5 border-b border-[#3A2E26]/10 text-[10px] font-bold uppercase tracking-widest text-[#3A2E26]/60">
                              <th className="p-4 pl-6">Coupon Code</th>
                              <th className="p-4">Discount Rate</th>
                              <th className="p-4">Offer Description</th>
                              <th className="p-4 text-center">Featured Banner</th>
                              <th className="p-4">Status</th>
                              <th className="p-4 pr-6 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#3A2E26]/10 text-xs">
                            {filteredCoupons.length === 0 ? (
                              <tr>
                                <td colSpan="6" className="p-8 text-center text-[#3A2E26]/50">
                                  No active coupons located. Click "Add Coupon" to create one.
                                </td>
                              </tr>
                            ) : (
                              filteredCoupons.map((c) => {
                                const isFeatured = settingsForm.announcement?.coupon_code === c.code || (!settingsForm.announcement?.coupon_code && coupons.filter(x => x.active)[0]?.code === c.code);
                                return (
                                  <tr key={c.code} className="hover:bg-[#3A2E26]/5 transition-colors">
                                    <td className="p-4 pl-6 align-middle font-bold text-[#3A2E26] font-mono tracking-wider">{c.code}</td>
                                    <td className="p-4 align-middle font-bold text-green-700 font-mono">{(c.discount * 100).toFixed(0)}% Off</td>
                                    <td className="p-4 align-middle font-medium text-gray-600">{c.description || 'No description provided'}</td>
                                    <td className="p-4 align-middle text-center">
                                      {c.active ? (
                                        <button
                                          type="button"
                                          onClick={() => handleFeatureCoupon(isFeatured ? '' : c.code)}
                                          className="p-1.5 hover:bg-yellow-50 rounded-full transition-colors cursor-pointer"
                                          title={isFeatured ? "Currently featured (Click to unfeature)" : "Click to feature in banner"}
                                        >
                                          <Star className={`w-4.5 h-4.5 ${isFeatured ? 'fill-amber-400 text-amber-500' : 'text-gray-300 hover:text-amber-500'}`} />
                                        </button>
                                      ) : (
                                        <span className="text-[10px] text-gray-400 font-bold italic">Inactive</span>
                                      )}
                                    </td>
                                    <td className="p-4 align-middle">
                                      <button
                                        type="button"
                                        onClick={() => handleToggleCouponActive(c)}
                                        className="relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none"
                                        style={{ backgroundColor: c.active ? '#7A8B6F' : '#E5E7EB' }}
                                        title={c.active ? "Click to Deactivate" : "Click to Activate"}
                                      >
                                        <span
                                          className="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out"
                                          style={{ transform: c.active ? 'translateX(20px)' : 'translateX(0px)' }}
                                        />
                                      </button>
                                    </td>
                                    <td className="p-4 pr-6 align-middle text-right">
                                      <div className="flex justify-end items-center gap-2">
                                        <button
                                          onClick={() => handleOpenEditCoupon(c)}
                                          className="p-1.5 text-gray-500 hover:text-[#3A2E26] hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                                          title="Edit Coupon"
                                        >
                                          <Edit className="w-4 h-4" />
                                        </button>
                                        <button
                                          onClick={() => handleDeleteCoupon(c.code)}
                                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                          title="Delete Coupon"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Coupon Banner Settings */}
                    <div className="bg-white rounded-3xl p-6 border border-[#E6D5C3]/30 shadow-sm space-y-4 mt-6">
                      <div className="flex items-center justify-between border-b border-[#E6D5C3]/20 pb-2">
                        <h3 className="text-lg font-bold">Coupon Banner Configuration</h3>
                        <button
                          type="button"
                          onClick={handleSaveBannerSettings}
                          className="px-4 py-2 bg-[#7A8B6F] hover:bg-black text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-sm cursor-pointer"
                        >
                          Save Banner Settings
                        </button>
                      </div>
                      <p className="text-xs text-[#3A2E26]/50">
                        This banner automatically appears when active coupons exist. You can customise the text, or select a specific coupon to feature.
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Featured Coupon Selector */}
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Featured Coupon Code</label>
                          <select
                            value={settingsForm.announcement?.coupon_code || ''}
                            onChange={(e) => setSettingsForm({
                              ...settingsForm,
                              announcement: { ...settingsForm.announcement, coupon_code: e.target.value }
                            })}
                            className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          >
                            <option value="">Auto (first active coupon)</option>
                            {coupons.filter(c => c.active).map(c => (
                              <option key={c.code} value={c.code}>
                                {c.code} — {(c.discount * 100).toFixed(0)}% OFF {c.description ? `(${c.description})` : ''}
                              </option>
                            ))}
                          </select>
                        </div>
                        {/* Badge Text */}
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Badge Label</label>
                          <input
                            type="text"
                            value={settingsForm.announcement?.badge_text || ''}
                            onChange={(e) => setSettingsForm({
                              ...settingsForm,
                              announcement: { ...settingsForm.announcement, badge_text: e.target.value }
                            })}
                            placeholder="Limited Offer"
                            className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          />
                        </div>
                        {/* Custom Banner Text */}
                        <div className="md:col-span-2">
                          <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Custom Banner Text <span className="font-normal text-[#3A2E26]/40">(leave empty for auto-generated)</span></label>
                          <input
                            type="text"
                            value={settingsForm.announcement?.text || ''}
                            onChange={(e) => setSettingsForm({
                              ...settingsForm,
                              announcement: { ...settingsForm.announcement, text: e.target.value }
                            })}
                            placeholder="e.g. Use promo code HAUS10 for extra 10% OFF at checkout!"
                            className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          />
                        </div>
                      </div>
                      {/* Active Toggle */}
                      <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={settingsForm.announcement?.active !== false}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            announcement: { ...settingsForm.announcement, active: e.target.checked }
                          })}
                          className="w-4 h-4 text-[#7A8B6F] border-gray-300 rounded focus:ring-[#7A8B6F]"
                        />
                        <span>Show Coupon Banner</span>
                      </label>
                      {coupons.filter(c => c.active).length === 0 && (
                        <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>No active coupons found. Create a coupon above first — the banner won't show until one exists.</span>
                        </div>
                      )}
                    </div>
                  </div>
                  {renderStorefrontPreview('identity')}
                </div>
              )}

              {activeTab === 'settings' && (
                 <div className="flex flex-col md:flex-row gap-8 items-start w-full animate-fadeIn">
                   {/* Left Column: Form */}
                   <form onSubmit={handleSaveSettings} className={`space-y-6 text-[#3A2E26] shrink-0 transition-all duration-300 ${previewDevice === 'pc' ? 'w-full md:w-[35%]' : 'w-full md:w-[50%]'}`}>
                      <div className="flex flex-col gap-1 border-b border-[#3A2E26]/10 pb-4">
                        <h2 className="text-xl font-bold tracking-tight uppercase text-[#3A2E26] font-sans">Site Settings</h2>
                        <p className="text-xs text-[#3A2E26]/60">Customize storefront content.</p>
                      </div>



                     {settingsSubTab === 'identity' && (
                       <>

                  {/* Brand Logo Settings */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 border-b border-[#3A2E26]/10 pb-2">Brand Identity & Logo</h3>
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <ImageUploader
                          label="Brand Logo Image"
                          value={settingsForm.logo_url}
                          onChange={(url) => setSettingsForm({ ...settingsForm, logo_url: url })}
                          showNotification={showNotification}
                          isSaving={saving}
                          setIsSaving={setSaving}
                        />
                      </div>
                    </div>
                  </div>

                </>
              )}

              {settingsSubTab === 'hero' && (
                <>
                  {/* Main Headline & Text */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 border-b border-[#3A2E26]/10 pb-2">Headline & Content</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Top Badge Pill Text</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.hero.badge}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            hero: { ...settingsForm.hero, badge: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Hausmade™ Luxury Bath Element"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Headline Part 1 (Normal)</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.hero.title_normal_1}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            hero: { ...settingsForm.hero, title_normal_1: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Reveal your"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Headline Part 2 (Italicized Highlight)</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.hero.title_italic}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            hero: { ...settingsForm.hero, title_italic: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. artisanal beauty"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Headline Part 3 (Normal)</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.hero.title_normal_2}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            hero: { ...settingsForm.hero, title_normal_2: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. with Kesar."
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Hero Description</label>
                        <AutoResizeTextarea
                          required
                          rows="3"
                          value={settingsForm.hero.description}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            hero: { ...settingsForm.hero, description: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                          placeholder="Main paragraph introducing product line"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Buttons & Navigation Links */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4 mt-6">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 border-b border-[#3A2E26]/10 pb-2">Call to Action Buttons & Links</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Primary Button Text</label>
                        <input
                          type="text"
                          value={settingsForm.hero.primary_button_text || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            hero: { ...settingsForm.hero, primary_button_text: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Select Your Pack"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Primary Button Link / Anchor</label>
                        <input
                          type="text"
                          value={settingsForm.hero.primary_button_link || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            hero: { ...settingsForm.hero, primary_button_link: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. #product-selector or /shop"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Secondary Button Text</label>
                        <input
                          type="text"
                          value={settingsForm.hero.secondary_button_text || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            hero: { ...settingsForm.hero, secondary_button_text: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Discover Our Craft"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Secondary Button Link / Anchor</label>
                        <input
                          type="text"
                          value={settingsForm.hero.secondary_button_link || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            hero: { ...settingsForm.hero, secondary_button_link: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. #story or /about"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Rating & Social Proof */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4 mt-6">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 border-b border-[#3A2E26]/10 pb-2">Rating & Social Proof Bar</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Star Icons Count</label>
                        <select
                          value={settingsForm.hero.rating_stars ?? 5}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            hero: { ...settingsForm.hero, rating_stars: parseInt(e.target.value, 10) }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        >
                          <option value={5}>5 Stars</option>
                          <option value={4}>4 Stars</option>
                          <option value={3}>3 Stars</option>
                          <option value={2}>2 Stars</option>
                          <option value={1}>1 Star</option>
                          <option value={0}>Hide Stars</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Rating Score Label</label>
                        <input
                          type="text"
                          value={settingsForm.hero.rating_score || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            hero: { ...settingsForm.hero, rating_score: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. 4.8 / 5.0 rating"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Happy Customers Counter / Subtext</label>
                        <input
                          type="text"
                          value={settingsForm.hero.rating_subtext || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            hero: { ...settingsForm.hero, rating_subtext: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Over 2,400+ happy bathers"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Image & Card Overlay */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4 mt-6">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 border-b border-[#3A2E26]/10 pb-2">Hero Image & Right Overlay Card</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <ImageUploader
                            label="Hero Main Image (Large)"
                            value={settingsForm.hero.image_url || ''}
                            onChange={(url) => setSettingsForm({
                              ...settingsForm,
                              hero: { ...settingsForm.hero, image_url: url }
                            })}
                            showNotification={showNotification}
                            isSaving={saving}
                            setIsSaving={setSaving}
                          />
                          <ImageUploader
                            label="Hero Overlapping Image (Small)"
                            value={settingsForm.hero.secondary_image_url || ''}
                            onChange={(url) => setSettingsForm({
                              ...settingsForm,
                              hero: { ...settingsForm.hero, secondary_image_url: url }
                            })}
                            showNotification={showNotification}
                            isSaving={saving}
                            setIsSaving={setSaving}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Overlay Card Subtitle / Category Tag</label>
                        <input
                          type="text"
                          value={settingsForm.hero.card_subtitle || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            hero: { ...settingsForm.hero, card_subtitle: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Royal Saffron Formula"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Overlay Card Badge Tag</label>
                        <input
                          type="text"
                          value={settingsForm.hero.card_badge || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            hero: { ...settingsForm.hero, card_badge: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. 100% Pure"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Overlay Card Main Title</label>
                        <input
                          type="text"
                          value={settingsForm.hero.card_title || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            hero: { ...settingsForm.hero, card_title: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Pure Kesar Artisanal Shaving Puck"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Rotating Circular Text</label>
                        <input
                          type="text"
                          value={settingsForm.hero.rotating_text || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            hero: { ...settingsForm.hero, rotating_text: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. HANDCRAFTED • 100% PURE ART •"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {settingsSubTab === 'product_selector' && (
                <>
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 border-b border-[#3A2E26]/10 pb-2">Product Selector Layout</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Section Top Label</label>
                        <input
                          type="text"
                          value={settingsForm.product_selector_header?.badge || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            product_selector_header: { ...settingsForm.product_selector_header, badge: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Choose Your Ritual"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Section Title</label>
                        <input
                          type="text"
                          value={settingsForm.product_selector_header?.title || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            product_selector_header: { ...settingsForm.product_selector_header, title: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Select Your Handmade Batch"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 border-b border-[#3A2E26]/10 pb-2">Right Content Box</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Top Left Badge</label>
                        <input
                          type="text"
                          value={settingsForm.product_selector_header?.product_badge || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            product_selector_header: { ...settingsForm.product_selector_header, product_badge: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. LUXURY BATH ELEMENT"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Top Right Badge (Weight)</label>
                        <input
                          type="text"
                          value={settingsForm.product_selector_header?.weight_badge || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            product_selector_header: { ...settingsForm.product_selector_header, weight_badge: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. 75g Bar"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Main Product Title</label>
                        <input
                          type="text"
                          value={settingsForm.product_selector_header?.product_title || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            product_selector_header: { ...settingsForm.product_selector_header, product_title: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Hausmade™ Kesar Soap"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Rating Text</label>
                        <input
                          type="text"
                          value={settingsForm.product_selector_header?.rating_text || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            product_selector_header: { ...settingsForm.product_selector_header, rating_text: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. 4.9 ★ · 480+ Happy Glow Reviews"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Product Description</label>
                        <AutoResizeTextarea
                          value={settingsForm.product_selector_header?.product_description || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            product_selector_header: { ...settingsForm.product_selector_header, product_description: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. A purely handmade cleansing bar..."
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4">
                    <div className="flex justify-between items-center border-b border-[#3A2E26]/10 pb-2">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70">Additional Thumbnails</h3>
                      <button
                        type="button"
                        onClick={() => {
                          const newImages = [...(settingsForm.product_selector_images || [])];
                          newImages.push({ src: '', alt: '' });
                          setSettingsForm({ ...settingsForm, product_selector_images: newImages });
                        }}
                        className="text-[10px] uppercase font-bold tracking-wider text-[#3A2E26]/60 hover:text-[#3A2E26] flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Add Image
                      </button>
                    </div>
                    <div className="space-y-4">
                      <p className="text-xs text-[#3A2E26]/50 italic">Note: The first thumbnail is always the selected pack image. Add additional alternative images here.</p>
                      {(settingsForm.product_selector_images || []).map((img, idx) => (
                        <div key={idx} className="flex gap-4 items-start p-4 bg-[#F5F1E8]/30 rounded-2xl border border-[#E6D5C3]/30">
                          <div className="flex-1 space-y-4">
                            <ImageUploader
                              label={`Thumbnail ${idx + 2} Image`}
                              value={img.src}
                              onChange={(url) => {
                                const newImages = [...settingsForm.product_selector_images];
                                newImages[idx].src = url;
                                setSettingsForm({ ...settingsForm, product_selector_images: newImages });
                              }}
                              showNotification={showNotification}
                              isSaving={saving}
                              setIsSaving={setSaving}
                            />
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Alt Text</label>
                              <input
                                type="text"
                                value={img.alt || ''}
                                onChange={(e) => {
                                  const newImages = [...settingsForm.product_selector_images];
                                  newImages[idx].alt = e.target.value;
                                  setSettingsForm({ ...settingsForm, product_selector_images: newImages });
                                }}
                                className="w-full px-4 py-2.5 bg-white border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                                placeholder="Alt text for SEO"
                              />
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const newImages = settingsForm.product_selector_images.filter((_, i) => i !== idx);
                              setSettingsForm({ ...settingsForm, product_selector_images: newImages });
                            }}
                            className="w-8 h-8 flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors mt-6 shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4 mt-6">
                    <div className="flex justify-between items-center border-b border-[#3A2E26]/10 pb-2">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70">Product Details (Accordion)</h3>
                      <button
                        type="button"
                        onClick={() => {
                          const current = settingsForm.product_details?.items || [];
                          setSettingsForm({
                            ...settingsForm,
                            product_details: {
                              ...settingsForm.product_details,
                              items: [...current, { id: 'new-' + Date.now(), title: 'New Item', content: '' }]
                            }
                          });
                        }}
                        className="px-3.5 py-1.5 bg-[#7A8B6F] hover:bg-[#68785c] text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1 shrink-0 border-none"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Accordion Item
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Section Title</label>
                        <input
                          type="text"
                          value={settingsForm.product_details?.title || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            product_details: { ...settingsForm.product_details, title: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. The Hausmade Difference"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Section Subtitle</label>
                        <input
                          type="text"
                          value={settingsForm.product_details?.subtitle || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            product_details: { ...settingsForm.product_details, subtitle: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Everything you need to know about our Kesar Soap."
                        />
                      </div>
                    </div>

                    <div className="space-y-4 mt-4">
                      {(settingsForm.product_details?.items || []).map((item, idx) => (
                        <div key={idx} className="flex flex-col gap-4 p-4 bg-[#F5F1E8]/30 rounded-2xl border border-[#E6D5C3]/30">
                          <div className="flex justify-between items-center">
                             <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70">Item {idx + 1}</label>
                             <button
                                type="button"
                                onClick={() => {
                                  const newItems = settingsForm.product_details.items.filter((_, i) => i !== idx);
                                  setSettingsForm({
                                    ...settingsForm,
                                    product_details: { ...settingsForm.product_details, items: newItems }
                                  });
                                }}
                                className="w-8 h-8 flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0 border-none bg-transparent"
                              >
                                <Trash2 className="w-4.5 h-4.5" />
                             </button>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Title</label>
                              <input
                                type="text"
                                value={item.title || ''}
                                onChange={(e) => {
                                  const newItems = [...settingsForm.product_details.items];
                                  newItems[idx].title = e.target.value;
                                  setSettingsForm({
                                    ...settingsForm,
                                    product_details: { ...settingsForm.product_details, items: newItems }
                                  });
                                }}
                                className="w-full px-4 py-2.5 bg-white border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                                placeholder="e.g. Benefits"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Format</label>
                              <select
                                value={item.format || 'paragraph'}
                                onChange={(e) => {
                                  const newItems = [...settingsForm.product_details.items];
                                  newItems[idx].format = e.target.value;
                                  setSettingsForm({
                                    ...settingsForm,
                                    product_details: { ...settingsForm.product_details, items: newItems }
                                  });
                                }}
                                className="w-full px-4 py-2.5 bg-white border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                              >
                                <option value="bullet">Bullet Points</option>
                                <option value="number">Numbered List</option>
                                <option value="paragraph">Paragraphs</option>
                              </select>
                            </div>
                          </div>
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Content (Line by Line)</label>
                            <AutoResizeTextarea
                              value={item.content || ''}
                              onChange={(e) => {
                                const newItems = [...settingsForm.product_details.items];
                                newItems[idx].content = e.target.value;
                                setSettingsForm({
                                  ...settingsForm,
                                  product_details: { ...settingsForm.product_details, items: newItems }
                                });
                              }}
                              className="w-full px-4 py-2.5 bg-white border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                              placeholder="Enter text line by line..."
                              rows={4}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {settingsSubTab === 'trust_badges' && (
                <>
                  {/* Hero Trust Badges Settings */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4">
                    <div className="flex justify-between items-center border-b border-[#3A2E26]/10 pb-2">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70">Hero Trust Badges</h3>
                      <button
                        type="button"
                        onClick={() => {
                          const current = settingsForm.trust_badges || [];
                          setSettingsForm({
                            ...settingsForm,
                            trust_badges: [...current, { title: '', description: '', icon: 'Leaf' }]
                          });
                        }}
                        className="px-3.5 py-1.5 bg-[#7A8B6F] hover:bg-[#68785c] text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1 shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Badge
                      </button>
                    </div>

                    <div className="space-y-4">
                      {(!settingsForm.trust_badges || settingsForm.trust_badges.length === 0) ? (
                        <p className="text-xs text-[#3A2E26]/60 italic py-2">No trust badges defined. Default storefront badges will be shown.</p>
                      ) : (
                        settingsForm.trust_badges.map((badge, idx) => (
                          <div key={idx} className="p-4 bg-[#FDFBF7] border border-[#E6D5C3]/30 rounded-2xl space-y-3 relative group">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-[#8C7A5B] uppercase tracking-wider">Badge #{idx + 1}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = [...settingsForm.trust_badges];
                                  updated.splice(idx, 1);
                                  setSettingsForm({ ...settingsForm, trust_badges: updated });
                                }}
                                className="text-red-500 hover:text-red-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Remove
                              </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <div className="md:col-span-2">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/50 mb-1">Title</label>
                                <input
                                  type="text"
                                  placeholder="e.g. 100% Natural Ingredients"
                                  required
                                  value={badge.title}
                                  onChange={(e) => {
                                    const updated = [...settingsForm.trust_badges];
                                    updated[idx] = { ...updated[idx], title: e.target.value };
                                    setSettingsForm({ ...settingsForm, trust_badges: updated });
                                  }}
                                  className="w-full px-4 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-sm focus:outline-none focus:border-[#3A2E26] font-bold text-[#3A2E26]"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/50 mb-1">Icon</label>
                                <select
                                  value={badge.icon || 'Leaf'}
                                  onChange={(e) => {
                                    const updated = [...settingsForm.trust_badges];
                                    updated[idx] = { ...updated[idx], icon: e.target.value };
                                    setSettingsForm({ ...settingsForm, trust_badges: updated });
                                  }}
                                  className="w-full px-4 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-sm focus:outline-none focus:border-[#3A2E26]"
                                >
                                  <option value="Leaf">🍃 Leaf</option>
                                  <option value="Award">🏆 Award / Ribbon</option>
                                  <option value="ShieldCheck">🛡️ Shield Check</option>
                                  <option value="Sparkles">✨ Sparkles</option>
                                  <option value="Heart">❤️ Heart</option>
                                  <option value="Activity">⚡ Activity</option>
                                  <option value="Package">📦 Package</option>
                                  <option value="Globe">🌐 Globe</option>
                                  <option value="Smile">😊 Smile</option>
                                  <option value="ThumbsUp">👍 Thumbs Up</option>
                                </select>
                              </div>
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/50 mb-1">Description</label>
                              <input
                                type="text"
                                placeholder="Describe this badge's benefit..."
                                required
                                value={badge.description}
                                onChange={(e) => {
                                  const updated = [...settingsForm.trust_badges];
                                  updated[idx] = { ...updated[idx], description: e.target.value };
                                  setSettingsForm({ ...settingsForm, trust_badges: updated });
                                }}
                                className="w-full px-4 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-sm focus:outline-none focus:border-[#3A2E26]"
                              />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}

              {settingsSubTab === 'story' && (
                <>
                  {/* Story Section Settings */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 border-b border-[#3A2E26]/10 pb-2">Heritage Story</h3>
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Story Badge / Subtitle</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.story.subtitle}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            story: { ...settingsForm.story, subtitle: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Story Title</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.story.title}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            story: { ...settingsForm.story, title: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">First Paragraph</label>
                        <AutoResizeTextarea
                          required
                          rows="3"
                          value={settingsForm.story.paragraph1}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            story: { ...settingsForm.story, paragraph1: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Second Paragraph</label>
                        <AutoResizeTextarea
                          required
                          rows="3"
                          value={settingsForm.story.paragraph2}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            story: { ...settingsForm.story, paragraph2: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                        />
                      </div>
                      <div>
                        <ImageUploader
                          label="Story Image"
                          value={settingsForm.story.image_url || ''}
                          onChange={(url) => setSettingsForm({
                            ...settingsForm,
                            story: { ...settingsForm.story, image_url: url }
                          })}
                          showNotification={showNotification}
                          isSaving={saving}
                          setIsSaving={setSaving}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Artisan / Author Name</label>
                          <input
                            type="text"
                            value={settingsForm.story.author_name || ''}
                            onChange={(e) => setSettingsForm({
                              ...settingsForm,
                              story: { ...settingsForm.story, author_name: e.target.value }
                            })}
                            className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Artisan / Author Title</label>
                          <input
                            type="text"
                            value={settingsForm.story.author_title || ''}
                            onChange={(e) => setSettingsForm({
                              ...settingsForm,
                              story: { ...settingsForm.story, author_title: e.target.value }
                            })}
                            className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Story Micro Pillars / Feature Badges Editor */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4 mt-6">
                    <div className="flex items-center justify-between border-b border-[#3A2E26]/10 pb-2 flex-wrap gap-2">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70">Story Micro Pillars / Key Features</h3>
                      <button
                        type="button"
                        onClick={() => {
                          const currentPillars = settingsForm.story?.pillars || [];
                          setSettingsForm({
                            ...settingsForm,
                            story: {
                              ...settingsForm.story,
                              pillars: [...currentPillars, { title: '', subtitle: '', icon: 'Sprout' }]
                            }
                          });
                        }}
                        className="px-3.5 py-1.5 bg-[#7A8B6F] hover:bg-[#68785c] text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1 shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Micro Pillar
                      </button>
                    </div>

                    <div className="space-y-4">
                      {(!settingsForm.story?.pillars || settingsForm.story.pillars.length === 0) ? (
                        <p className="text-xs text-[#3A2E26]/60 italic py-2">No micro pillars defined. Default features will be shown on storefront.</p>
                      ) : (
                        settingsForm.story.pillars.map((pillar, idx) => (
                          <div key={idx} className="p-4 bg-[#FDFBF7] border border-[#E6D5C3]/30 rounded-2xl space-y-3 relative group">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold uppercase tracking-wider text-[#3A2E26]/60">Pillar #{idx + 1}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = settingsForm.story.pillars.filter((_, i) => i !== idx);
                                  setSettingsForm({
                                    ...settingsForm,
                                    story: { ...settingsForm.story, pillars: updated }
                                  });
                                }}
                                className="p-1 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                title="Remove pillar"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/50 mb-1">Feature Title</label>
                                <input
                                  type="text"
                                  placeholder="e.g. Sustainable Farming"
                                  required
                                  value={pillar.title}
                                  onChange={(e) => {
                                    const updated = [...settingsForm.story.pillars];
                                    updated[idx] = { ...updated[idx], title: e.target.value };
                                    setSettingsForm({
                                      ...settingsForm,
                                      story: { ...settingsForm.story, pillars: updated }
                                    });
                                  }}
                                  className="w-full px-4 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-sm focus:outline-none focus:border-[#3A2E26] font-bold text-[#3A2E26]"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/50 mb-1">Feature Subtitle / Description</label>
                                <input
                                  type="text"
                                  placeholder="e.g. Ethically sourced non-GMO herbs"
                                  value={pillar.subtitle}
                                  onChange={(e) => {
                                    const updated = [...settingsForm.story.pillars];
                                    updated[idx] = { ...updated[idx], subtitle: e.target.value };
                                    setSettingsForm({
                                      ...settingsForm,
                                      story: { ...settingsForm.story, pillars: updated }
                                    });
                                  }}
                                  className="w-full px-4 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-sm focus:outline-none focus:border-[#3A2E26]"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/50 mb-1">Icon</label>
                                <select
                                  value={pillar.icon || 'Sprout'}
                                  onChange={(e) => {
                                    const updated = [...settingsForm.story.pillars];
                                    updated[idx] = { ...updated[idx], icon: e.target.value };
                                    setSettingsForm({
                                      ...settingsForm,
                                      story: { ...settingsForm.story, pillars: updated }
                                    });
                                  }}
                                  className="w-full px-4 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-sm focus:outline-none focus:border-[#3A2E26]"
                                >
                                  <option value="Sprout">🌱 Sprout / Plant</option>
                                  <option value="Sparkles">✨ Sparkles</option>
                                  <option value="Leaf">🍃 Leaf</option>
                                  <option value="Award">🏆 Award</option>
                                  <option value="ShieldCheck">🛡️ Shield Check</option>
                                  <option value="Flower2">🌸 Flower</option>
                                  <option value="Droplets">💧 Droplets</option>
                                  <option value="HeartHandshake">🤝 Heart Handshake</option>
                                  <option value="CheckCircle2">✅ Check Circle</option>
                                </select>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}

              {settingsSubTab === 'contact' && (
                <>
                  {/* Footer Branding & Content Settings */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 border-b border-[#3A2E26]/10 pb-2">Footer Branding & Custom Content</h3>

                    <div className="space-y-4 pt-1">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Footer Brand Tagline</label>
                        <input
                          type="text"
                          value={settingsForm.footer?.tagline || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            footer: { ...settingsForm.footer, tagline: e.target.value }
                          })}
                          placeholder="Reveal Your Artisanal Beauty"
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Footer About / Description Text</label>
                        <AutoResizeTextarea
                          value={settingsForm.footer?.description || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            footer: { ...settingsForm.footer, description: e.target.value }
                          })}
                          placeholder="Purely handmade luxury bath elements..."
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          rows={3}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Marketing By (Company Name)</label>
                          <input
                            type="text"
                            value={settingsForm.footer?.marketing_by || ''}
                            onChange={(e) => setSettingsForm({
                              ...settingsForm,
                              footer: { ...settingsForm.footer, marketing_by: e.target.value }
                            })}
                            placeholder="HAUSMADE"
                            className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Social Media Subtext</label>
                          <input
                            type="text"
                            value={settingsForm.footer?.social_subtext || ''}
                            onChange={(e) => setSettingsForm({
                              ...settingsForm,
                              footer: { ...settingsForm.footer, social_subtext: e.target.value }
                            })}
                            placeholder="Stay connected for new launches..."
                            className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Copyright / Bottom Bar Text</label>
                        <input
                          type="text"
                          value={settingsForm.footer?.copyright_text || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            footer: { ...settingsForm.footer, copyright_text: e.target.value }
                          })}
                          placeholder="© 2026 Hausmade. All rights reserved."
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Contact / Footer Details */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 border-b border-[#3A2E26]/10 pb-2">Customer Care & Footer Contact</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Support Email</label>
                        <input
                          type="email"
                          required
                          value={settingsForm.contact.email}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            contact: { ...settingsForm.contact, email: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Support Helpline Phone</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.contact.phone}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            contact: { ...settingsForm.contact, phone: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Marketing Address</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.contact.address}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            contact: { ...settingsForm.contact, address: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Social Media Redirection Links */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 border-b border-[#3A2E26]/10 pb-2">Social Media Redirect Links</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Instagram URL</label>
                        <input
                          type="url"
                          value={settingsForm.social_links?.instagram || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            social_links: { ...settingsForm.social_links, instagram: e.target.value }
                          })}
                          placeholder="https://instagram.com/..."
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Facebook URL</label>
                        <input
                          type="url"
                          value={settingsForm.social_links?.facebook || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            social_links: { ...settingsForm.social_links, facebook: e.target.value }
                          })}
                          placeholder="https://facebook.com/..."
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Twitter URL</label>
                        <input
                          type="url"
                          value={settingsForm.social_links?.twitter || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            social_links: { ...settingsForm.social_links, twitter: e.target.value }
                          })}
                          placeholder="https://twitter.com/..."
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">YouTube URL</label>
                        <input
                          type="url"
                          value={settingsForm.social_links?.youtube || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            social_links: { ...settingsForm.social_links, youtube: e.target.value }
                          })}
                          placeholder="https://youtube.com/..."
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">WhatsApp Number</label>
                        <input
                          type="text"
                          value={settingsForm.social_links?.whatsapp || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            social_links: { ...settingsForm.social_links, whatsapp: e.target.value }
                          })}
                          placeholder="e.g. 919876543210"
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {settingsSubTab === 'policies' && (
                <>
                  {/* Store Policies Editing Section */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4">
                    <div className="flex justify-between items-center border-b border-[#3A2E26]/10 pb-3">
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70">Store Legal Policies (Collapsible CRUD)</h3>
                        <p className="text-[11px] text-[#3A2E26]/60 mt-0.5">Click any policy title to expand and edit its content.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOpenPolicySection(prev => prev ? null : 'terms')}
                        className="text-[11px] font-bold text-[#7A8B6F] hover:underline cursor-pointer"
                      >
                        {openPolicySection ? 'Collapse All' : 'Expand Terms'}
                      </button>
                    </div>
                    
                    <div className="space-y-3 pt-1">
                      {[
                        {
                          id: 'terms',
                          title: 'Terms & Conditions',
                          icon: FileText,
                          field: 'policies_terms',
                          defaultValue: defaultTerms
                        },
                        {
                          id: 'privacy',
                          title: 'Privacy Policy',
                          icon: ShieldCheck,
                          field: 'policies_privacy',
                          defaultValue: defaultPrivacy
                        },
                        {
                          id: 'shipping',
                          title: 'Shipping & Delivery Policy',
                          icon: Truck,
                          field: 'policies_shipping',
                          defaultValue: defaultShipping
                        },
                        {
                          id: 'refund',
                          title: 'Return & Refund Policy',
                          icon: RotateCcw,
                          field: 'policies_refund',
                          defaultValue: defaultRefund
                        }
                      ].map((policy) => {
                        const Icon = policy.icon;
                        const isOpen = openPolicySection === policy.id;
                        const textVal = settingsForm[policy.field] || policy.defaultValue;

                        return (
                          <div key={policy.id} className="border border-[#E6D5C3]/50 rounded-2xl overflow-hidden bg-[#FDFBF7] transition-all duration-200">
                            <button
                              type="button"
                              onClick={() => setOpenPolicySection(isOpen ? null : policy.id)}
                              className="w-full px-5 py-4 flex items-center justify-between hover:bg-[#F5EFE6]/50 transition-colors text-left cursor-pointer select-none"
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${isOpen ? 'bg-[#3A2E26] text-white' : 'bg-[#3A2E26]/5 text-[#3A2E26]'}`}>
                                  <Icon className="w-4 h-4" />
                                </div>
                                <div>
                                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#3A2E26]">{policy.title}</h4>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <ChevronDown className={`w-4 h-4 text-[#3A2E26]/60 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                              </div>
                            </button>

                            {isOpen && (
                              <div className="p-5 border-t border-[#E6D5C3]/40 bg-white space-y-3 animate-fadeIn">
                                <div className="flex justify-between items-center border-b border-[#3A2E26]/5 pb-2">
                                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#3A2E26]/60">Policy Document Content</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSettingsForm(prev => ({ ...prev, [policy.field]: policy.defaultValue }));
                                      showNotification(`Loaded standard ${policy.title} template`, 'info');
                                    }}
                                    className="text-[10px] font-bold text-[#8C7A5B] hover:underline cursor-pointer"
                                  >
                                    Load Standard Template
                                  </button>
                                </div>
                                <AutoResizeTextarea
                                  value={textVal}
                                  onChange={(e) => setSettingsForm({
                                    ...settingsForm,
                                    [policy.field]: e.target.value
                                  })}
                                  placeholder={`Enter customized ${policy.title}...`}
                                  className="w-full px-4 py-3 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-xs sm:text-sm focus:outline-none focus:border-[#3A2E26] font-mono leading-relaxed"
                                  rows={10}
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {settingsSubTab === 'delhivery' && (
                <>
                  {/* Delhivery Settings Section */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4">
                    <div className="flex justify-between items-center border-b border-[#3A2E26]/10 pb-2">
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70">Delhivery Shipping Integration</h3>
                        <p className="text-[10px] text-gray-500 font-sans mt-1">Configure Delhivery credentials and pickup warehouse coordinates.</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={settingsForm.delhivery?.active || false}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            delhivery: { ...settingsForm.delhivery, active: e.target.checked }
                          })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#7A8B6F]"></div>
                        <span className="ml-2.5 text-xs font-bold uppercase tracking-wider text-[#3A2E26]">
                          {settingsForm.delhivery?.active ? "Active" : "Disabled"}
                        </span>
                      </label>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">API Auth Token</label>
                        <div className="relative">
                          <input
                            type={showApiToken ? "text" : "password"}
                            value={settingsForm.delhivery?.api_token || ''}
                            onChange={(e) => setSettingsForm({
                              ...settingsForm,
                              delhivery: { ...settingsForm.delhivery, api_token: e.target.value }
                            })}
                            placeholder="Enter Delhivery API Token..."
                            className="w-full pl-4 pr-12 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => setShowApiToken(!showApiToken)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#3A2E26]/50 hover:text-[#3A2E26] transition-colors focus:outline-none"
                          >
                            {showApiToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-2">API Environment Mode</label>
                        <div className="flex gap-6">
                          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[#3A2E26] select-none">
                            <input
                              type="radio"
                              name="delhivery_mode"
                              value="test"
                              checked={settingsForm.delhivery?.mode === 'test'}
                              onChange={() => setSettingsForm({
                                ...settingsForm,
                                delhivery: { ...settingsForm.delhivery, mode: 'test' }
                              })}
                              className="text-[#7A8B6F] focus:ring-[#7A8B6F]"
                            />
                            Staging (Sandbox)
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-amber-700 select-none">
                            <input
                              type="radio"
                              name="delhivery_mode"
                              value="live"
                              checked={settingsForm.delhivery?.mode === 'live'}
                              onChange={() => setSettingsForm({
                                ...settingsForm,
                                delhivery: { ...settingsForm.delhivery, mode: 'live' }
                              })}
                              className="text-[#C97C5D] focus:ring-[#C97C5D]"
                            />
                            Live (Production)
                          </label>
                        </div>
                      </div>

                      <div className="border-t border-[#3A2E26]/5 pt-4">
                        <h4 className="text-xs font-bold uppercase text-[#3A2E26] mb-3">Default Pickup Warehouse Location</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1">Delhivery Warehouse Name</label>
                            <input
                              type="text"
                              value={settingsForm.delhivery?.warehouse_name || ''}
                              onChange={(e) => setSettingsForm({
                                ...settingsForm,
                                delhivery: { ...settingsForm.delhivery, warehouse_name: e.target.value }
                              })}
                              placeholder="e.g. Hausmade Soaps"
                              className="w-full px-3 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-xs font-semibold text-[#3A2E26]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1">Warehouse Contact Person Name</label>
                            <input
                              type="text"
                              value={settingsForm.delhivery?.pickup_name || ''}
                              onChange={(e) => setSettingsForm({
                                ...settingsForm,
                                delhivery: { ...settingsForm.delhivery, pickup_name: e.target.value }
                              })}
                              placeholder="e.g. Hausmade Soap Shop"
                              className="w-full px-3 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-xs font-semibold text-[#3A2E26]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1">Contact Phone</label>
                            <input
                              type="text"
                              value={settingsForm.delhivery?.pickup_phone || ''}
                              onChange={(e) => setSettingsForm({
                                ...settingsForm,
                                delhivery: { ...settingsForm.delhivery, pickup_phone: e.target.value }
                              })}
                              placeholder="e.g. 7600081431"
                              className="w-full px-3 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-xs font-semibold text-[#3A2E26]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1">Contact Email</label>
                            <input
                              type="email"
                              value={settingsForm.delhivery?.pickup_email || ''}
                              onChange={(e) => setSettingsForm({
                                ...settingsForm,
                                delhivery: { ...settingsForm.delhivery, pickup_email: e.target.value }
                              })}
                              placeholder="e.g. shipping@hausmade.in"
                              className="w-full px-3 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-xs font-semibold text-[#3A2E26]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1">Pin Code</label>
                            <input
                              type="text"
                              value={settingsForm.delhivery?.pickup_pincode || ''}
                              onChange={(e) => setSettingsForm({
                                ...settingsForm,
                                delhivery: { ...settingsForm.delhivery, pickup_pincode: e.target.value }
                              })}
                              placeholder="e.g. 395010"
                              className="w-full px-3 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-xs font-semibold text-[#3A2E26]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1">City</label>
                            <input
                              type="text"
                              value={settingsForm.delhivery?.pickup_city || ''}
                              onChange={(e) => setSettingsForm({
                                ...settingsForm,
                                delhivery: { ...settingsForm.delhivery, pickup_city: e.target.value }
                              })}
                              placeholder="e.g. Surat"
                              className="w-full px-3 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-xs font-semibold text-[#3A2E26]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1">State</label>
                            <input
                              type="text"
                              value={settingsForm.delhivery?.pickup_state || ''}
                              onChange={(e) => setSettingsForm({
                                ...settingsForm,
                                delhivery: { ...settingsForm.delhivery, pickup_state: e.target.value }
                              })}
                              placeholder="e.g. Gujarat"
                              className="w-full px-3 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-xs font-semibold text-[#3A2E26]"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1">Complete Address</label>
                            <input
                              type="text"
                              value={settingsForm.delhivery?.pickup_address || ''}
                              onChange={(e) => setSettingsForm({
                                ...settingsForm,
                                delhivery: { ...settingsForm.delhivery, pickup_address: e.target.value }
                              })}
                              placeholder="e.g. 305 Muktidham Society, Near Sitanagar Chowk"
                              className="w-full px-3 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-xs font-semibold text-[#3A2E26]"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1">Seller GST Number</label>
                            <input
                              type="text"
                              value={settingsForm.delhivery?.gst_number || ''}
                              onChange={(e) => setSettingsForm({
                                ...settingsForm,
                                delhivery: { ...settingsForm.delhivery, gst_number: e.target.value.toUpperCase() }
                              })}
                              placeholder="e.g. 24JVLPK1207E1ZT"
                              maxLength={15}
                              className="w-full px-3 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-xs font-semibold text-[#3A2E26] uppercase"
                            />
                            <p className="mt-1 text-[10px] text-[#3A2E26]/50">Shown on shipping labels. Leave empty to use the GST Delhivery has on record.</p>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-[#3A2E26]/10 flex justify-end">
                          <button
                            type="button"
                            onClick={handleSaveSettings}
                            disabled={saving}
                            className="px-6 py-2.5 bg-[#7A8B6F] hover:bg-[#68785c] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-sm flex items-center gap-1.5"
                          >
                            {saving ? 'Saving...' : 'Save Delhivery Settings'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
              {settingsSubTab === 'shipping' && (
                <>
                  {/* Shipping Charges Section */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 border-b border-[#3A2E26]/10 pb-2">Shipping Charges Configuration</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1">Standard Shipping Fee (₹)</label>
                        <input
                          type="number"
                          value={settingsForm.shipping?.standard_fee || 0}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            shipping: { ...settingsForm.shipping, standard_fee: parseFloat(e.target.value) || 0 }
                          })}
                          placeholder="e.g. 49"
                          className="w-full px-4 py-2.5 bg-[#F9F7F4] border-none rounded-xl focus:ring-2 focus:ring-[#3A2E26]/20 transition-all text-sm font-semibold text-[#3A2E26]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1">Free Shipping Threshold (₹)</label>
                        <input
                          type="number"
                          value={settingsForm.shipping?.free_shipping_threshold || 0}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            shipping: { ...settingsForm.shipping, free_shipping_threshold: parseFloat(e.target.value) || 0 }
                          })}
                          placeholder="e.g. 499"
                          className="w-full px-4 py-2.5 bg-[#F9F7F4] border-none rounded-xl focus:ring-2 focus:ring-[#3A2E26]/20 transition-all text-sm font-semibold text-[#3A2E26]"
                        />
                        <p className="text-[10px] text-gray-500 font-sans mt-1">Orders above this amount will have ₹0 shipping fee.</p>
                      </div>

                      <div className="pt-3 border-t border-[#3A2E26]/10 flex justify-end">
                        <button
                          type="button"
                          onClick={handleSaveSettings}
                          disabled={saving}
                          className="px-6 py-2.5 bg-[#7A8B6F] hover:bg-[#68785c] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-sm flex items-center gap-1.5"
                        >
                          {saving ? 'Saving...' : 'Save Shipping Settings'}
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {settingsSubTab === 'login_modal' && (
                <>
                  {/* Login Popup Settings Section */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 border-b border-[#3A2E26]/10 pb-2">Login Popup Customization</h3>
                    <div className="space-y-4">
                      <div>
                        <ImageUploader
                          label="Login Banner Image"
                          value={settingsForm.login_modal?.image_url}
                          onChange={(url) => setSettingsForm({
                            ...settingsForm,
                            login_modal: { ...settingsForm.login_modal, image_url: url }
                          })}
                          showNotification={showNotification}
                          isSaving={saving}
                          setIsSaving={setSaving}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Headline Title</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.login_modal?.title || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            login_modal: { ...settingsForm.login_modal, title: e.target.value }
                          })}
                          placeholder="e.g., Botanical Simplicity."
                          className="w-full pl-4 pr-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-semibold text-[#3A2E26]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Description Text</label>
                        <textarea
                          required
                          rows={4}
                          value={settingsForm.login_modal?.description || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            login_modal: { ...settingsForm.login_modal, description: e.target.value }
                          })}
                          placeholder="Describe the login benefits, discounts, etc."
                          className="w-full pl-4 pr-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-medium text-[#3A2E26] resize-none"
                        />
                      </div>

                      <div className="pt-3 border-t border-[#3A2E26]/10 flex justify-end">
                        <button
                          type="button"
                          onClick={handleSaveSettings}
                          disabled={saving}
                          className="px-6 py-2.5 bg-[#7A8B6F] hover:bg-[#68785c] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-sm flex items-center gap-1.5"
                        >
                          {saving ? 'Saving...' : 'Save Login Settings'}
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {settingsSubTab === 'subscription' && (
                <>
                  {/* Subscribe & Save Section Settings */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 border-b border-[#3A2E26]/10 pb-2">Subscribe & Save Banner</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Section Badge</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.subscription?.badge || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            subscription: { ...settingsForm.subscription, badge: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Main Title (Normal)</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.subscription?.title_normal || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            subscription: { ...settingsForm.subscription, title_normal: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Title Highlight (Accent color)</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.subscription?.title_highlight || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            subscription: { ...settingsForm.subscription, title_highlight: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Description Text</label>
                        <AutoResizeTextarea
                          required
                          rows="2"
                          value={settingsForm.subscription?.description || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            subscription: { ...settingsForm.subscription, description: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Perk 1 (Left Box)</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.subscription?.perk1 || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            subscription: { ...settingsForm.subscription, perk1: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Perk 2 (Middle Box)</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.subscription?.perk2 || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            subscription: { ...settingsForm.subscription, perk2: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Perk 3 (Right Box)</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.subscription?.perk3 || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            subscription: { ...settingsForm.subscription, perk3: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Right Widget Card Badge</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.subscription?.card_badge || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            subscription: { ...settingsForm.subscription, card_badge: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Right Widget Card Title</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.subscription?.card_title || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            subscription: { ...settingsForm.subscription, card_title: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Right Widget Card Description</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.subscription?.card_description || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            subscription: { ...settingsForm.subscription, card_description: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Configure Button Text</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.subscription?.button_text || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            subscription: { ...settingsForm.subscription, button_text: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Global Subscription Discount Percentage (%)</label>
                        <input
                          type="number"
                          required
                          min="0"
                          max="100"
                          step="0.5"
                          value={settingsForm.subscription_discount_pct !== undefined ? settingsForm.subscription_discount_pct : ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            subscription_discount_pct: e.target.value === '' ? '' : (parseFloat(e.target.value) || 0)
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {settingsSubTab === 'faqs' && (
                <>
                  {/* Storefront FAQ Section Header CRUD Card */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4 mb-6">
                    <div className="flex justify-between items-center border-b border-[#3A2E26]/10 pb-3">
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70">FAQ Section Header</h3>
                        <p className="text-[11px] text-[#3A2E26]/60 mt-0.5">Customize the subtitle badge, main title, and description text displayed on the storefront FAQ section.</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">
                          Subtitle / Badge (Top Line)
                        </label>
                        <input
                          type="text"
                          value={settingsForm.faq_header?.badge || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            faq_header: { ...(settingsForm.faq_header || {}), badge: e.target.value }
                          })}
                          placeholder="e.g. Got Questions?"
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">
                          Main Heading Title
                        </label>
                        <input
                          type="text"
                          value={settingsForm.faq_header?.title || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            faq_header: { ...(settingsForm.faq_header || {}), title: e.target.value }
                          })}
                          placeholder="e.g. Frequently Asked Questions"
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">
                          Section Subtitle / Description
                        </label>
                        <AutoResizeTextarea
                          rows="2"
                          value={settingsForm.faq_header?.description || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            faq_header: { ...(settingsForm.faq_header || {}), description: e.target.value }
                          })}
                          placeholder="e.g. Everything you need to know about our handcrafted soaps and ordering process."
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Frequently Asked Questions (FAQ) Settings */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-[#3A2E26]/10 pb-2 flex-wrap gap-2">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70">FAQ Items List</h3>
                      <button
                        type="button"
                        onClick={() => {
                          const currentFaqs = settingsForm.faqs || [];
                          setSettingsForm({
                            ...settingsForm,
                            faqs: [...currentFaqs, { q: '', a: '' }]
                          });
                        }}
                        className="px-3.5 py-1.5 bg-[#7A8B6F] hover:bg-[#68785c] text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1 shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add FAQ Item
                      </button>
                    </div>

                    <div className="space-y-4">
                      {(!settingsForm.faqs || settingsForm.faqs.length === 0) ? (
                        <p className="text-xs text-[#3A2E26]/60 italic py-2">No FAQ items defined. Default storefront FAQs will be shown.</p>
                      ) : (
                        settingsForm.faqs.map((faq, idx) => (
                          <div key={idx} className="p-4 bg-[#FDFBF7] border border-[#E6D5C3]/30 rounded-2xl space-y-3 relative group">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-[#8C7A5B] uppercase tracking-wider">Question #{idx + 1}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const updatedFaqs = [...settingsForm.faqs];
                                  updatedFaqs.splice(idx, 1);
                                  setSettingsForm({
                                    ...settingsForm,
                                    faqs: updatedFaqs
                                  });
                                }}
                                className="text-red-500 hover:text-red-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Remove
                              </button>
                            </div>

                            <div className="space-y-2">
                              <input
                                type="text"
                                placeholder="Question (e.g. What is your shipping policy?)"
                                required
                                value={faq.q}
                                onChange={(e) => {
                                  const updatedFaqs = [...settingsForm.faqs];
                                  updatedFaqs[idx].q = e.target.value;
                                  setSettingsForm({
                                    ...settingsForm,
                                    faqs: updatedFaqs
                                  });
                                }}
                                className="w-full px-4 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-sm focus:outline-none focus:border-[#3A2E26] font-bold text-[#3A2E26]"
                              />
                              <AutoResizeTextarea
                                placeholder="Answer details..."
                                required
                                rows="3"
                                value={faq.a}
                                onChange={(e) => {
                                  const updatedFaqs = [...settingsForm.faqs];
                                  updatedFaqs[idx].a = e.target.value;
                                  setSettingsForm({
                                    ...settingsForm,
                                    faqs: updatedFaqs
                                  });
                                }}
                                className="w-full px-4 py-2.5 bg-white border border-[#E6D5C3]/40 rounded-xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                              />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}

              {settingsSubTab === 'ingredients' && (
                <>
                  {/* Ingredients Section Header Settings */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4 mb-6">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 border-b border-[#3A2E26]/10 pb-2">Ingredients Section Header</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Top Pill Badge Text</label>
                        <input
                          type="text"
                          value={settingsForm.ingredients_header?.badge || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            ingredients_header: { ...settingsForm.ingredients_header, badge: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Pure & Honest"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Badge Icon</label>
                        <select
                          value={settingsForm.ingredients_header?.badge_icon || 'Leaf'}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            ingredients_header: { ...settingsForm.ingredients_header, badge_icon: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        >
                          <option value="Leaf">Leaf Icon</option>
                          <option value="Sparkles">Sparkles Icon</option>
                          <option value="Flower2">Flower Icon</option>
                          <option value="Droplets">Droplets Icon</option>
                          <option value="HeartHandshake">Heart Handshake Icon</option>
                          <option value="Award">Award Icon</option>
                          <option value="ShieldCheck">Shield Check Icon</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Headline Part 1 (Normal)</label>
                        <input
                          type="text"
                          value={settingsForm.ingredients_header?.title_normal || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            ingredients_header: { ...settingsForm.ingredients_header, title_normal: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Ingredients You Can"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Headline Part 2 (Underlined Highlight)</label>
                        <input
                          type="text"
                          value={settingsForm.ingredients_header?.title_highlight || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            ingredients_header: { ...settingsForm.ingredients_header, title_highlight: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Pronounce"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Section Subtitle / Description</label>
                        <AutoResizeTextarea
                          rows="3"
                          value={settingsForm.ingredients_header?.description || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            ingredients_header: { ...settingsForm.ingredients_header, description: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                          placeholder="Section description text..."
                        />
                      </div>
                    </div>
                  </div>

                  {/* Ingredients List Editor */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-[#3A2E26]/10 pb-2 flex-wrap gap-2">
                      <div className="flex items-center gap-4">
                        <h3 className="text-lg font-bold">Ingredients List</h3>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={settingsForm.ingredients_active}
                            onChange={(e) => setSettingsForm({ ...settingsForm, ingredients_active: e.target.checked })}
                          />
                          <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#7A8B6F]"></div>
                          <span className="ml-2 text-xs font-bold text-[#3A2E26]/70 uppercase tracking-wide">
                            {settingsForm.ingredients_active ? 'Active' : 'Deactive'}
                          </span>
                        </label>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const current = settingsForm.ingredients || [];
                          setSettingsForm({
                            ...settingsForm,
                            ingredients: [...current, { name: '', benefit: '', icon: 'Sparkles' }]
                          });
                        }}
                        className="px-3.5 py-1.5 bg-[#7A8B6F] hover:bg-[#68785c] text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1 shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Ingredient
                      </button>
                    </div>

                    <div className="space-y-4">
                      {(!settingsForm.ingredients || settingsForm.ingredients.length === 0) ? (
                        <p className="text-xs text-[#3A2E26]/60 italic py-2">No ingredients defined. Default storefront ingredients will be shown.</p>
                      ) : (
                        settingsForm.ingredients.map((ing, idx) => (
                          <div key={idx} className="p-4 bg-[#FDFBF7] border border-[#E6D5C3]/30 rounded-2xl space-y-3 relative group">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-[#8C7A5B] uppercase tracking-wider">Ingredient #{idx + 1}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = [...settingsForm.ingredients];
                                  updated.splice(idx, 1);
                                  setSettingsForm({ ...settingsForm, ingredients: updated });
                                }}
                                className="text-red-500 hover:text-red-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Remove
                              </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <div className="md:col-span-2">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/50 mb-1">Name</label>
                                <input
                                  type="text"
                                  placeholder="e.g. Pure Kashmiri Kesar"
                                  required
                                  value={ing.name}
                                  onChange={(e) => {
                                    const updated = [...settingsForm.ingredients];
                                    updated[idx] = { ...updated[idx], name: e.target.value };
                                    setSettingsForm({ ...settingsForm, ingredients: updated });
                                  }}
                                  className="w-full px-4 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-sm focus:outline-none focus:border-[#3A2E26] font-bold text-[#3A2E26]"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/50 mb-1">Icon</label>
                                <select
                                  value={ing.icon || 'Sparkles'}
                                  onChange={(e) => {
                                    const updated = [...settingsForm.ingredients];
                                    updated[idx] = { ...updated[idx], icon: e.target.value };
                                    setSettingsForm({ ...settingsForm, ingredients: updated });
                                  }}
                                  className="w-full px-4 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-sm focus:outline-none focus:border-[#3A2E26]"
                                >
                                  <option value="Sparkles">✨ Sparkles</option>
                                  <option value="HeartHandshake">🤝 Heart</option>
                                  <option value="Flower2">🌸 Flower</option>
                                  <option value="Droplets">💧 Droplets</option>
                                  <option value="Leaf">🍃 Leaf</option>
                                </select>
                              </div>
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/50 mb-1">Benefit Description</label>
                              <AutoResizeTextarea
                                placeholder="Describe the ingredient benefit..."
                                required
                                rows="2"
                                value={ing.benefit}
                                onChange={(e) => {
                                  const updated = [...settingsForm.ingredients];
                                  updated[idx] = { ...updated[idx], benefit: e.target.value };
                                  setSettingsForm({ ...settingsForm, ingredients: updated });
                                }}
                                className="w-full px-4 py-2.5 bg-white border border-[#E6D5C3]/40 rounded-xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                              />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}

                            {settingsSubTab === 'instagram_feed' && (
                <div className="bg-[#FDFBF7] rounded-lg border border-[#3A2E26]/5 w-full mb-10">
                  {/* Header Title Bar */}
                  <div className="bg-white rounded-t-lg border-b border-[#3A2E26]/5 p-6 flex items-center justify-between shadow-sm">
                    <div>
                      <h2 className="text-2xl font-serif text-[#2A2B2A]">Instagram Feed</h2>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[#2A2B2A]/40 mt-1">Curating Your Social Presence</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setInstaForm({ image_url: '', post_url: '', display_order: (settingsForm.instagram_feed?.posts?.length || 0) + 1 });
                        setEditingInstaIdx(null);
                        setIsInstaModalOpen(true);
                      }}
                      className="px-5 py-2.5 bg-[#2A2B2A] hover:bg-black text-white text-xs font-bold uppercase tracking-wider rounded transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Add Post
                    </button>
                  </div>

                  {/* Header Settings Section */}
                  <div className="p-8 pb-10 border-b border-[#3A2E26]/5">
                    <h3 className="text-base font-serif text-[#3A2E26] mb-4">Header Settings</h3>
                    
                    <div className="bg-[#F9F9F9] p-6 rounded-xl border border-gray-100 shadow-sm w-full">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                        <div className="flex flex-col">
                          <label className="block text-[10px] font-bold uppercase tracking-widest text-[#9CA3AF] mb-3 leading-[1.5]">
                            Eyebrow<br/>(@Tag)
                          </label>
                          <input
                            type="text"
                            value={settingsForm.instagram_feed?.username || ''}
                            onChange={(e) => setSettingsForm({
                              ...settingsForm,
                              instagram_feed: { ...settingsForm.instagram_feed, username: e.target.value }
                            })}
                            className="w-full px-4 py-3 bg-white border border-[#E5E7EB] rounded shadow-sm focus:outline-none focus:border-[#A38A58] text-sm text-[#6B7280]"
                            placeholder="@hausmade"
                          />
                        </div>
                        <div className="flex flex-col">
                          <label className="block text-[10px] font-bold uppercase tracking-widest text-[#9CA3AF] mb-3 leading-[1.5]">
                            Main<br/>Heading
                          </label>
                          <input
                            type="text"
                            value={settingsForm.instagram_feed?.title || ''}
                            onChange={(e) => setSettingsForm({
                              ...settingsForm,
                              instagram_feed: { ...settingsForm.instagram_feed, title: e.target.value }
                            })}
                            className="w-full px-4 py-3 bg-white border border-[#E5E7EB] rounded shadow-sm focus:outline-none focus:border-[#A38A58] text-sm text-[#6B7280]"
                            placeholder="Follow Us on Instagram"
                          />
                        </div>
                        <div className="flex flex-col">
                          <label className="block text-[10px] font-bold uppercase tracking-widest text-[#9CA3AF] mb-3 leading-[1.5]">
                            Subheading
                          </label>
                          <input
                            type="text"
                            value={settingsForm.instagram_feed?.subtitle || ''}
                            onChange={(e) => setSettingsForm({
                              ...settingsForm,
                              instagram_feed: { ...settingsForm.instagram_feed, subtitle: e.target.value }
                            })}
                            className="w-full px-4 py-3 bg-white border border-[#E5E7EB] rounded shadow-sm focus:outline-none focus:border-[#A38A58] text-sm text-[#6B7280]"
                            placeholder="A glimpse into our world"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Post Collection Section */}
                  <div className="p-8">
                    <h3 className="text-sm font-serif text-[#2A2B2A] mb-6">Post Collection</h3>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {(!settingsForm.instagram_feed?.posts || settingsForm.instagram_feed.posts.length === 0) ? (
                        <div 
                          className="col-span-full py-10 text-center text-sm text-[#2A2B2A]/40 italic cursor-pointer hover:text-[#2A2B2A]/60"
                          onClick={() => {
                            setInstaForm({ image_url: '', post_url: '', display_order: 1 });
                            setEditingInstaIdx(null);
                            setIsInstaModalOpen(true);
                          }}
                        >
                          No posts added yet. Click "Add Post" to start curating your feed.
                        </div>
                      ) : (
                        settingsForm.instagram_feed.posts
                          .sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
                          .map((post, idx) => (
                            <div 
                              key={idx} 
                              className="aspect-square relative group cursor-pointer overflow-hidden rounded-md border border-[#3A2E26]/5"
                              onClick={() => {
                                setInstaForm({
                                  image_url: post.image_url || '',
                                  post_url: post.post_url || '',
                                  display_order: post.display_order || 0
                                });
                                setEditingInstaIdx(idx);
                                setIsInstaModalOpen(true);
                              }}
                            >
                              <img src={post.image_url || '/images/pack-single.png'} alt={`Post ${idx}`} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
                                <span className="text-white text-xs font-bold uppercase tracking-wider">Edit Post</span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const updated = settingsForm.instagram_feed.posts.filter((_, i) => i !== idx);
                                    const updatedSettings = {
                                      ...settingsForm,
                                      instagram_feed: { ...settingsForm.instagram_feed, posts: updated }
                                    };
                                    setSettingsForm(updatedSettings);
                                    
                                    updateSiteSettings(updatedSettings, token).then(() => {
                                      showNotification('Post deleted!');
                                    }).catch(console.error);
                                  }}
                                  className="p-2 bg-red-500/90 text-white rounded-full hover:bg-red-600 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

{settingsSubTab === 'difference' && (
                <>
                  {/* Comparison Section Header & Table Labels */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4 mb-6">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 border-b border-[#3A2E26]/10 pb-2">Comparison Section Header & Table Labels</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Top Badge Pill Text</label>
                        <input
                          type="text"
                          value={settingsForm.difference?.badge || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            difference: { ...settingsForm.difference, badge: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. The Difference"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Badge Icon</label>
                        <select
                          value={settingsForm.difference?.badge_icon || 'Sparkles'}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            difference: { ...settingsForm.difference, badge_icon: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        >
                          <option value="Sparkles">Sparkles Icon</option>
                          <option value="Leaf">Leaf Icon</option>
                          <option value="Award">Award Icon</option>
                          <option value="ShieldCheck">Shield Check Icon</option>
                          <option value="Flower2">Flower Icon</option>
                          <option value="Droplets">Droplets Icon</option>
                          <option value="HeartHandshake">Heart Handshake Icon</option>
                          <option value="CheckCircle2">Check Circle Icon</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Headline Part 1 (Normal)</label>
                        <input
                          type="text"
                          value={settingsForm.difference?.title_normal || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            difference: { ...settingsForm.difference, title_normal: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Why Hausmade is"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Headline Part 2 (Italic Highlight)</label>
                        <input
                          type="text"
                          value={settingsForm.difference?.title_italic || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            difference: { ...settingsForm.difference, title_italic: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Different"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Section Subtitle / Description</label>
                        <AutoResizeTextarea
                          rows="2"
                          value={settingsForm.difference?.description || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            difference: { ...settingsForm.difference, description: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                          placeholder="Subtitle description text..."
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Column 1 Header (Feature Title)</label>
                        <input
                          type="text"
                          value={settingsForm.difference?.col1_title || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            difference: { ...settingsForm.difference, col1_title: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Botanical Quality"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Column 2 Header (Competitor / Mass Market)</label>
                        <input
                          type="text"
                          value={settingsForm.difference?.col2_title || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            difference: { ...settingsForm.difference, col2_title: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Mass-Market"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Column 2 Subtitle</label>
                        <input
                          type="text"
                          value={settingsForm.difference?.col2_subtitle || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            difference: { ...settingsForm.difference, col2_subtitle: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Synthetic bars"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Column 3 Header (Your Brand)</label>
                        <input
                          type="text"
                          value={settingsForm.difference?.col3_title || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            difference: { ...settingsForm.difference, col3_title: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Hausmade™"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Column 3 Highlight Badge</label>
                        <input
                          type="text"
                          value={settingsForm.difference?.col3_badge || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            difference: { ...settingsForm.difference, col3_badge: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. Best Choice"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Comparison Rows List Editor */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4 mb-6">
                    <div className="flex items-center justify-between border-b border-[#3A2E26]/10 pb-2 flex-wrap gap-2">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70">Comparison Criteria Rows</h3>
                      <button
                        type="button"
                        onClick={() => {
                          const currentItems = settingsForm.difference?.items || [];
                          setSettingsForm({
                            ...settingsForm,
                            difference: {
                              ...settingsForm.difference,
                              items: [...currentItems, { feature: '', detail: '', commercial: false, pure: true }]
                            }
                          });
                        }}
                        className="px-3.5 py-1.5 bg-[#7A8B6F] hover:bg-[#68785c] text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1 shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Comparison Row
                      </button>
                    </div>

                    <div className="space-y-4">
                      {(!settingsForm.difference?.items || settingsForm.difference.items.length === 0) ? (
                        <p className="text-xs text-[#3A2E26]/60 italic py-2">No comparison rows defined. Default rows will be shown on storefront.</p>
                      ) : (
                        settingsForm.difference.items.map((rowItem, idx) => (
                          <div key={idx} className="p-4 bg-[#FDFBF7] border border-[#E6D5C3]/30 rounded-2xl space-y-3 relative group">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold uppercase tracking-wider text-[#3A2E26]/60">Row #{idx + 1}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = settingsForm.difference.items.filter((_, i) => i !== idx);
                                  setSettingsForm({
                                    ...settingsForm,
                                    difference: { ...settingsForm.difference, items: updated }
                                  });
                                }}
                                className="p-1 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                title="Remove row"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/50 mb-1">Feature / Criteria Name</label>
                                <input
                                  type="text"
                                  placeholder="e.g. Dense Shaving Cushion Lather"
                                  required
                                  value={rowItem.feature}
                                  onChange={(e) => {
                                    const updated = [...settingsForm.difference.items];
                                    updated[idx] = { ...updated[idx], feature: e.target.value };
                                    setSettingsForm({
                                      ...settingsForm,
                                      difference: { ...settingsForm.difference, items: updated }
                                    });
                                  }}
                                  className="w-full px-4 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-sm focus:outline-none focus:border-[#3A2E26] font-bold text-[#3A2E26]"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/50 mb-1">Detail Explanation</label>
                                <input
                                  type="text"
                                  placeholder="e.g. Commercial foams collapse quickly; Hausmade holds dense foam"
                                  value={rowItem.detail || ''}
                                  onChange={(e) => {
                                    const updated = [...settingsForm.difference.items];
                                    updated[idx] = { ...updated[idx], detail: e.target.value };
                                    setSettingsForm({
                                      ...settingsForm,
                                      difference: { ...settingsForm.difference, items: updated }
                                    });
                                  }}
                                  className="w-full px-4 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-sm focus:outline-none focus:border-[#3A2E26]"
                                />
                              </div>
                              <div className="flex items-center gap-6 pt-1 md:col-span-2">
                                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#3A2E26]">
                                  <input
                                    type="checkbox"
                                    checked={rowItem.commercial}
                                    onChange={(e) => {
                                      const updated = [...settingsForm.difference.items];
                                      updated[idx] = { ...updated[idx], commercial: e.target.checked };
                                      setSettingsForm({
                                        ...settingsForm,
                                        difference: { ...settingsForm.difference, items: updated }
                                      });
                                    }}
                                    className="w-4 h-4 rounded text-[#7A8B6F] focus:ring-[#7A8B6F] cursor-pointer"
                                  />
                                  <span>{settingsForm.difference?.col2_title || 'Mass-Market'}: Checkmark (True)</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#7A8B6F]">
                                  <input
                                    type="checkbox"
                                    checked={rowItem.pure}
                                    onChange={(e) => {
                                      const updated = [...settingsForm.difference.items];
                                      updated[idx] = { ...updated[idx], pure: e.target.checked };
                                      setSettingsForm({
                                        ...settingsForm,
                                        difference: { ...settingsForm.difference, items: updated }
                                      });
                                    }}
                                    className="w-4 h-4 rounded text-[#7A8B6F] focus:ring-[#7A8B6F] cursor-pointer"
                                  />
                                  <span>{settingsForm.difference?.col3_title || 'Hausmade™'}: Checkmark (True)</span>
                                </label>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Footer Trust Badge Settings */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 border-b border-[#3A2E26]/10 pb-2">Bottom Trust Badge Tag</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Footer Badge Icon</label>
                        <select
                          value={settingsForm.difference?.footer_icon || 'Leaf'}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            difference: { ...settingsForm.difference, footer_icon: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        >
                          <option value="Leaf">Leaf Icon</option>
                          <option value="Sparkles">Sparkles Icon</option>
                          <option value="Award">Award Icon</option>
                          <option value="ShieldCheck">Shield Check Icon</option>
                          <option value="Flower2">Flower Icon</option>
                          <option value="Droplets">Droplets Icon</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Footer Badge Text</label>
                        <input
                          type="text"
                          value={settingsForm.difference?.footer_text || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            difference: { ...settingsForm.difference, footer_text: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                          placeholder="e.g. 100% Verified Botanical Ingredients"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}
                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-8 py-3 bg-[#3A2E26] hover:bg-[#2A201A] text-white font-bold text-sm rounded-2xl shadow-md transition-colors cursor-pointer flex items-center justify-center min-w-[8rem]"
                    >
                      {saving ? 'Saving...' : 'Save Site Settings'}
                    </button>
                  </div>
                </form>

                {renderStorefrontPreview(settingsSubTab, true)}
              </div>
            )}

              {activeTab === 'payment_gateway' && (
                <div className="w-full max-w-4xl mx-auto space-y-6 animate-fadeIn">
                  <div className="flex flex-col gap-1 border-b border-[#3A2E26]/10 pb-4">
                    <h2 className="text-xl font-bold tracking-tight uppercase text-[#3A2E26] font-sans">Payment Gateway Configuration</h2>
                    <p className="text-xs text-[#3A2E26]/60">Manage your Cashfree merchant accounts, credentials, and transaction modes.</p>
                  </div>

                  <form onSubmit={handleSaveSettings} className="space-y-6">
                    {/* Cashfree Payment Gateway Panel */}
                    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#3A2E26]/10 shadow-sm space-y-6">
                      <div className="flex justify-between items-center border-b border-[#3A2E26]/10 pb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#7A8B6F]/10 text-[#7A8B6F] flex items-center justify-center font-bold font-serif text-lg">
                            CF
                          </div>
                          <div>
                            <h3 className="text-sm font-bold uppercase tracking-wider text-[#3A2E26]">Cashfree Payment Gateway</h3>
                            <p className="text-[10px] text-gray-500 font-sans">Accept UPI, Credit/Debit Cards, Net Banking, and Wallet payments instantly.</p>
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={settingsForm.cashfree?.active || false}
                            onChange={(e) => {
                              const isActive = e.target.checked;
                              setSettingsForm(prev => ({
                                ...prev,
                                cashfree: { ...prev.cashfree, active: isActive },
                                ...(isActive && prev.razorpay ? { razorpay: { ...prev.razorpay, active: false } } : {})
                              }));
                            }}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#7A8B6F]"></div>
                          <span className="ml-2.5 text-xs font-bold uppercase tracking-wider text-[#3A2E26]">
                            {settingsForm.cashfree?.active ? "Active" : "Disabled"}
                          </span>
                        </label>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Sandbox credentials */}
                        <div className="p-5 bg-gray-50/50 rounded-2xl border border-[#3A2E26]/5 space-y-4">
                          <div className="flex items-center justify-between border-b pb-2">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Test Environment (Sandbox)</span>
                            <span className="px-2 py-0.5 rounded-full text-[9px] bg-gray-200 text-gray-600 font-bold uppercase">Sandbox</span>
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">App ID (Test)</label>
                            <input
                              type="text"
                              value={settingsForm.cashfree?.app_id_test || ''}
                              onChange={(e) => setSettingsForm({
                                ...settingsForm,
                                cashfree: { ...settingsForm.cashfree, app_id_test: e.target.value }
                              })}
                              placeholder="TEST104445831599a0..."
                              className="w-full px-4 py-2.5 bg-white border border-[#E6D5C3]/40 rounded-2xl text-xs focus:outline-none focus:border-[#3A2E26] font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Secret Key (Test)</label>
                            <input
                              type="password"
                              value={settingsForm.cashfree?.secret_key_test || ''}
                              onChange={(e) => setSettingsForm({
                                ...settingsForm,
                                cashfree: { ...settingsForm.cashfree, secret_key_test: e.target.value }
                              })}
                              placeholder="cfsk_ma_test_..."
                              className="w-full px-4 py-2.5 bg-white border border-[#E6D5C3]/40 rounded-2xl text-xs focus:outline-none focus:border-[#3A2E26] font-mono"
                            />
                          </div>
                        </div>

                        {/* Live credentials */}
                        <div className="p-5 bg-yellow-50/10 rounded-2xl border border-yellow-100/30 space-y-4">
                          <div className="flex items-center justify-between border-b pb-2">
                            <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Live Environment (Production)</span>
                            <span className="px-2 py-0.5 rounded-full text-[9px] bg-amber-100 text-amber-800 font-bold uppercase">Live</span>
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">App ID (Live)</label>
                            <input
                              type="text"
                              value={settingsForm.cashfree?.app_id_live || ''}
                              onChange={(e) => setSettingsForm({
                                ...settingsForm,
                                cashfree: { ...settingsForm.cashfree, app_id_live: e.target.value }
                              })}
                              placeholder="Enter Live App ID..."
                              className="w-full px-4 py-2.5 bg-white border border-[#E6D5C3]/40 rounded-2xl text-xs focus:outline-none focus:border-[#3A2E26] font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Secret Key (Live)</label>
                            <input
                              type="password"
                              value={settingsForm.cashfree?.secret_key_live || ''}
                              onChange={(e) => setSettingsForm({
                                ...settingsForm,
                                cashfree: { ...settingsForm.cashfree, secret_key_live: e.target.value }
                              })}
                              placeholder="Enter Live Secret Key..."
                              className="w-full px-4 py-2.5 bg-white border border-[#E6D5C3]/40 rounded-2xl text-xs focus:outline-none focus:border-[#3A2E26] font-mono"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Mode selection */}
                      <div className="pt-2 border-t border-[#3A2E26]/5">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-2">Environment Mode</label>
                        <div className="flex gap-6">
                          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[#3A2E26] select-none">
                            <input
                              type="radio"
                              name="cashfree_mode_page"
                              value="test"
                              checked={settingsForm.cashfree?.mode === 'test'}
                              onChange={() => setSettingsForm({
                                ...settingsForm,
                                cashfree: { ...settingsForm.cashfree, mode: 'test' }
                              })}
                              className="text-[#7A8B6F] focus:ring-[#7A8B6F]"
                            />
                            Test / Sandbox Mode
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-amber-700 select-none">
                            <input
                              type="radio"
                              name="cashfree_mode_page"
                              value="live"
                              checked={settingsForm.cashfree?.mode === 'live'}
                              onChange={() => setSettingsForm({
                                ...settingsForm,
                                cashfree: { ...settingsForm.cashfree, mode: 'live' }
                              })}
                              className="text-[#C97C5D] focus:ring-[#C97C5D]"
                            />
                            Live / Production Mode
                          </label>
                        </div>
                      </div>
                    </div>
                    
                    {/* Razorpay Payment Gateway Panel */}
                    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#3A2E26]/10 shadow-sm space-y-6 mt-6">
                      <div className="flex justify-between items-center border-b border-[#3A2E26]/10 pb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold font-serif text-lg">
                            RZ
                          </div>
                          <div>
                            <h3 className="text-sm font-bold uppercase tracking-wider text-[#3A2E26]">Razorpay Payment Gateway</h3>
                            <p className="text-[10px] text-gray-500 font-sans">Accept UPI, Credit/Debit Cards, Net Banking, and Wallets.</p>
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={settingsForm.razorpay?.active || false}
                            onChange={(e) => {
                              const isActive = e.target.checked;
                              setSettingsForm(prev => ({
                                ...prev,
                                razorpay: { ...prev.razorpay, active: isActive },
                                ...(isActive && prev.cashfree ? { cashfree: { ...prev.cashfree, active: false } } : {})
                              }));
                            }}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                          <span className="ml-2.5 text-xs font-bold uppercase tracking-wider text-[#3A2E26]">
                            {settingsForm.razorpay?.active ? "Active" : "Disabled"}
                          </span>
                        </label>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Sandbox credentials */}
                        <div className="p-5 bg-gray-50/50 rounded-2xl border border-[#3A2E26]/5 space-y-4">
                          <div className="flex items-center justify-between border-b pb-2">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Test Environment (Sandbox)</span>
                            <span className="px-2 py-0.5 rounded-full text-[9px] bg-gray-200 text-gray-600 font-bold uppercase">Sandbox</span>
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Key ID (Test)</label>
                            <input
                              type="text"
                              value={settingsForm.razorpay?.key_id_test || ''}
                              onChange={(e) => setSettingsForm({
                                ...settingsForm,
                                razorpay: { ...settingsForm.razorpay, key_id_test: e.target.value }
                              })}
                              placeholder="rzp_test_..."
                              className="w-full px-4 py-2.5 bg-white border border-[#E6D5C3]/40 rounded-2xl text-xs focus:outline-none focus:border-[#3A2E26] font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Key Secret (Test)</label>
                            <input
                              type="password"
                              value={settingsForm.razorpay?.key_secret_test || ''}
                              onChange={(e) => setSettingsForm({
                                ...settingsForm,
                                razorpay: { ...settingsForm.razorpay, key_secret_test: e.target.value }
                              })}
                              placeholder="Enter Test Secret..."
                              className="w-full px-4 py-2.5 bg-white border border-[#E6D5C3]/40 rounded-2xl text-xs focus:outline-none focus:border-[#3A2E26] font-mono"
                            />
                          </div>
                        </div>

                        {/* Live credentials */}
                        <div className="p-5 bg-yellow-50/10 rounded-2xl border border-yellow-100/30 space-y-4">
                          <div className="flex items-center justify-between border-b pb-2">
                            <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Live Environment (Production)</span>
                            <span className="px-2 py-0.5 rounded-full text-[9px] bg-amber-100 text-amber-800 font-bold uppercase">Live</span>
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Key ID (Live)</label>
                            <input
                              type="text"
                              value={settingsForm.razorpay?.key_id_live || ''}
                              onChange={(e) => setSettingsForm({
                                ...settingsForm,
                                razorpay: { ...settingsForm.razorpay, key_id_live: e.target.value }
                              })}
                              placeholder="rzp_live_..."
                              className="w-full px-4 py-2.5 bg-white border border-[#E6D5C3]/40 rounded-2xl text-xs focus:outline-none focus:border-[#3A2E26] font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Key Secret (Live)</label>
                            <input
                              type="password"
                              value={settingsForm.razorpay?.key_secret_live || ''}
                              onChange={(e) => setSettingsForm({
                                ...settingsForm,
                                razorpay: { ...settingsForm.razorpay, key_secret_live: e.target.value }
                              })}
                              placeholder="Enter Live Secret..."
                              className="w-full px-4 py-2.5 bg-white border border-[#E6D5C3]/40 rounded-2xl text-xs focus:outline-none focus:border-[#3A2E26] font-mono"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Mode selection */}
                      <div className="pt-2 border-t border-[#3A2E26]/5">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-2">Environment Mode</label>
                        <div className="flex gap-6">
                          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[#3A2E26] select-none">
                            <input
                              type="radio"
                              name="razorpay_mode_page"
                              value="test"
                              checked={settingsForm.razorpay?.mode === 'test'}
                              onChange={() => setSettingsForm({
                                ...settingsForm,
                                razorpay: { ...settingsForm.razorpay, mode: 'test' }
                              })}
                              className="text-blue-600 focus:ring-blue-600"
                            />
                            Test / Sandbox Mode
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-amber-700 select-none">
                            <input
                              type="radio"
                              name="razorpay_mode_page"
                              value="live"
                              checked={settingsForm.razorpay?.mode === 'live'}
                              onChange={() => setSettingsForm({
                                ...settingsForm,
                                razorpay: { ...settingsForm.razorpay, mode: 'live' }
                              })}
                              className="text-[#C97C5D] focus:ring-[#C97C5D]"
                            />
                            Live / Production Mode
                          </label>
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                      <button
                        type="submit"
                        disabled={saving}
                        className="px-8 py-3 bg-[#3A2E26] hover:bg-[#2A201A] text-white font-bold text-sm rounded-2xl shadow-md transition-colors cursor-pointer flex items-center justify-center min-w-[8rem]"
                      >
                        {saving ? 'Saving...' : 'Save Gateway Credentials'}
                      </button>
                    </div>
                  </form>
                </div>
              )}


              {activeTab === 'reviews' && (
                <div className="flex flex-col md:flex-row gap-6 animate-fadeIn items-start w-full">
                  {isReviewModalOpen ? (
                    // Split screen: Form on Left, Live Storefront Preview on Right
                    <>
                      <div className="w-full md:w-[45%] shrink-0 space-y-6">
                        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#3A2E26]/10 shadow-sm">
                          <div className="flex justify-between items-center border-b border-[#3A2E26]/10 pb-4 mb-6">
                            <div>
                              <h2 className="text-xl font-bold tracking-tight uppercase text-[#3A2E26]">
                                {editingReview ? 'Edit Review' : 'Create Review'}
                              </h2>
                              <p className="text-xs text-[#3A2E26]/60 mt-0.5">
                                {editingReview ? 'Modify rating & comment' : 'Add custom customer review'}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setIsReviewModalOpen(false);
                                setEditingReview(null);
                              }}
                              className="px-3 py-1.5 bg-[#3A2E26]/5 hover:bg-[#3A2E26]/10 text-[#3A2E26] rounded-xl text-xs font-bold uppercase transition-all cursor-pointer"
                            >
                              Back to List
                            </button>
                          </div>

                          <form onSubmit={handleSaveReview} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Customer Name *</label>
                                <input
                                  required
                                  type="text"
                                  value={reviewForm.userName}
                                  onChange={(e) => setReviewForm({ ...reviewForm, userName: e.target.value })}
                                  placeholder="e.g. Elena Parker"
                                  className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Customer Email *</label>
                                <input
                                  required
                                  type="email"
                                  value={reviewForm.userEmail}
                                  onChange={(e) => setReviewForm({ ...reviewForm, userEmail: e.target.value })}
                                  placeholder="e.g. elena@example.com"
                                  className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                                />
                              </div>
                            </div>
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Select Product *</label>
                              <select
                                required
                                value={reviewForm.productId}
                                onChange={(e) => {
                                  const selectedProd = products.find(p => p.id === e.target.value || p._id === e.target.value);
                                  setReviewForm({
                                    ...reviewForm,
                                    productId: e.target.value,
                                    productTitle: selectedProd ? selectedProd.title : ''
                                  });
                                }}
                                className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                              >
                                <option value="">-- Choose Product Pack --</option>
                                {products.map(p => (
                                  <option key={p.id || p._id} value={p.id || p._id}>{p.title}</option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Rating Stars</label>
                              <div className="flex items-center gap-1.5 py-1 font-sans">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                                    className="p-1 text-amber-500 hover:scale-110 transition-transform cursor-pointer"
                                  >
                                    <Star
                                      className={`w-6 h-6 ${
                                        star <= reviewForm.rating
                                          ? 'fill-amber-500 text-amber-500'
                                          : 'text-gray-300'
                                      }`}
                                    />
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Comment / Content</label>
                              <AutoResizeTextarea
                                required
                                rows="4"
                                value={reviewForm.comment}
                                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                                placeholder="Review content details..."
                                className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                              />
                            </div>

                            {!editingReview && (
                              <div>
                                <label className="flex items-center gap-2 text-sm font-semibold text-[#3A2E26] cursor-pointer py-1">
                                  <input
                                    type="checkbox"
                                    checked={reviewForm.approved}
                                    onChange={(e) => setReviewForm({ ...reviewForm, approved: e.target.checked })}
                                    className="w-4 h-4 text-[#7A8B6F] border-gray-300 rounded focus:ring-[#7A8B6F]"
                                  />
                                  <span>Automatically Approve Review</span>
                                </label>
                              </div>
                            )}

                            <div className="flex justify-end gap-3 pt-4">
                              <button
                                type="button"
                                onClick={() => {
                                  setIsReviewModalOpen(false);
                                  setEditingReview(null);
                                }}
                                className="px-5 py-2.5 border border-[#E6D5C3] hover:bg-gray-50 text-[#3A2E26] font-bold text-sm rounded-2xl transition-colors cursor-pointer bg-white"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                disabled={saving}
                                className="px-5 py-2.5 bg-[#3A2E26] hover:bg-[#2A201A] text-white font-bold text-sm rounded-2xl shadow-md transition-colors cursor-pointer flex items-center justify-center min-w-[5rem]"
                              >
                                {saving ? 'Saving...' : editingReview ? 'Save Changes' : 'Create Review'}
                              </button>
                            </div>
                          </form>
                        </div>
                      </div>
                      
                      {/* Live storefront preview shown during edits */}
                      {renderStorefrontPreview('reviews')}
                    </>
                  ) : (
                    // Regular full screen layout for viewing table
                    <div className="flex-1 min-w-0 w-full space-y-6">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#3A2E26]/10 pb-4">
                        <div>
                          <h2 className="text-xl font-bold tracking-tight uppercase text-[#3A2E26] font-sans">Reviews Moderation</h2>
                          <p className="text-xs text-[#3A2E26]/60">Approve or reject customer reviews & manage storefront section header</p>
                        </div>
                        <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap sm:flex-nowrap">
                          <div className="relative w-full sm:w-64">
                            <Search className="w-4 h-4 text-[#3A2E26]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input 
                              type="text"
                              placeholder="Search reviews..."
                              value={reviewSearch}
                              onChange={(e) => setReviewSearch(e.target.value)}
                              className="w-full pl-10 pr-4 py-2 bg-white border border-[#3A2E26]/10 rounded-2xl text-xs focus:outline-none focus:border-[#3A2E26] transition-colors font-medium"
                            />
                          </div>
                          <button
                            onClick={() => setShowReviewsHeaderCard(!showReviewsHeaderCard)}
                            className="px-4 py-2 bg-[#7A8B6F] hover:bg-[#68785C] text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
                          >
                            <Sliders className="w-3.5 h-3.5" />
                            <span>{showReviewsHeaderCard ? 'Hide Header Edit' : 'Edit Section Header'}</span>
                          </button>
                          <button
                            onClick={handleOpenCreateReview}
                            className="px-4 py-2 bg-[#3A2E26] hover:bg-[#2A201A] text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Review</span>
                          </button>
                        </div>
                      </div>

                      {/* Storefront Review Section Header CRUD Card */}
                      {showReviewsHeaderCard && (
                        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#3A2E26]/10 shadow-sm space-y-4 animate-fadeIn">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-[#3A2E26]/10 pb-3">
                            <div>
                              <h3 className="text-sm font-bold uppercase tracking-wider text-[#3A2E26] font-sans flex items-center gap-2">
                                <MessageSquare className="w-4 h-4 text-[#8C7A5B]" />
                                Storefront Reviews Header Settings
                              </h3>
                              <p className="text-[11px] text-[#3A2E26]/60 mt-0.5">Customize the subtitle badge, main title, and rating text displayed on the storefront reviews section.</p>
                            </div>
                            <div className="flex items-center gap-2 self-end sm:self-auto">
                              <button
                                type="button"
                                onClick={handleSaveSettings}
                                disabled={saving}
                                className="px-4 py-1.5 bg-[#3A2E26] hover:bg-[#2A201A] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                              >
                                {saving ? 'Saving...' : 'Save Header Settings'}
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">
                                Subtitle / Badge (Top Line)
                              </label>
                              <input
                                type="text"
                                value={settingsForm.reviews_header?.badge || ''}
                                onChange={(e) => setSettingsForm({
                                  ...settingsForm,
                                  reviews_header: { ...(settingsForm.reviews_header || {}), badge: e.target.value }
                                })}
                                placeholder="e.g. Reviews"
                                className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                              />
                              <p className="text-[10px] text-gray-400 mt-1">Shows as: — {settingsForm.reviews_header?.badge || 'Reviews'} —</p>
                            </div>

                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">
                                Main Heading Title
                              </label>
                              <input
                                type="text"
                                value={settingsForm.reviews_header?.title || ''}
                                onChange={(e) => setSettingsForm({
                                  ...settingsForm,
                                  reviews_header: { ...(settingsForm.reviews_header || {}), title: e.target.value }
                                })}
                                placeholder="e.g. What Our Customers Say"
                                className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">
                                Rating & Trust Subtext
                              </label>
                              <input
                                type="text"
                                value={settingsForm.reviews_header?.rating_subtext || ''}
                                onChange={(e) => setSettingsForm({
                                  ...settingsForm,
                                  reviews_header: { ...(settingsForm.reviews_header || {}), rating_subtext: e.target.value }
                                })}
                                placeholder="e.g. 4.9 / 5 · Verified by Google · 2,400+ reviews"
                                className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="bg-white rounded-3xl border border-[#3A2E26]/10 shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-[#3A2E26]/5 border-b border-[#3A2E26]/10 text-[10px] font-bold uppercase tracking-widest text-[#3A2E26]/60">
                                <th className="p-4 pl-6">Customer</th>
                                <th className="p-4">Product</th>
                                <th className="p-4">Rating</th>
                                <th className="p-4">Comment</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 pr-6 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#3A2E26]/10 text-xs">
                              {(() => {
                                const filtered = reviews.filter(r => {
                                  const searchLower = reviewSearch.toLowerCase();
                                  return (
                                    r.userName?.toLowerCase().includes(searchLower) ||
                                    r.productTitle?.toLowerCase().includes(searchLower) ||
                                    r.comment?.toLowerCase().includes(searchLower)
                                  );
                                });
                                if (filtered.length === 0) {
                                  return (
                                    <tr>
                                      <td colSpan="6" className="p-8 text-center text-[#3A2E26]/50">
                                        No reviews submitted yet.
                                      </td>
                                    </tr>
                                  );
                                }
                                return filtered.map((r) => (
                                  <tr key={r.id || r._id} className="hover:bg-[#3A2E26]/5 transition-colors">
                                    <td className="p-4 pl-6 align-middle">
                                      <div className="font-bold text-[#3A2E26]">{r.userName}</div>
                                      <div className="text-[10px] text-gray-400 font-mono mt-0.5">{r.userEmail}</div>
                                    </td>
                                    <td className="p-4 align-middle font-semibold text-gray-700">{r.productTitle}</td>
                                    <td className="p-4 align-middle">
                                      <div className="flex items-center gap-0.5 text-amber-500">
                                        {[...Array(5)].map((_, i) => (
                                          <Star
                                            key={i}
                                            className={`w-3.5 h-3.5 ${
                                              i < r.rating
                                                ? 'fill-amber-500 text-amber-500'
                                                : 'text-gray-200'
                                            }`}
                                          />
                                        ))}
                                      </div>
                                    </td>
                                    <td className="p-4 align-middle text-gray-600 max-w-xs truncate" title={r.comment}>
                                      {r.comment}
                                    </td>
                                    <td className="p-4 align-middle">
                                      {r.approved ? (
                                        <span className="px-2.5 py-0.5 bg-green-50 text-green-700 border border-green-200 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                          Approved
                                        </span>
                                      ) : (
                                        <span className="px-2.5 py-0.5 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                          Pending
                                        </span>
                                      )}
                                    </td>
                                    <td className="p-4 pr-6 align-middle text-right">
                                      <div className="flex justify-end items-center gap-2">
                                        {!r.approved && (
                                          <button
                                            onClick={() => handleApproveReview(r.id || r._id)}
                                            className="px-2.5 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                                          >
                                            Approve
                                          </button>
                                        )}
                                        <button
                                          onClick={() => handleOpenEditReview(r)}
                                          className="p-1.5 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                                          title="Edit Review"
                                        >
                                          <Edit className="w-4 h-4" />
                                        </button>
                                        <button
                                          onClick={() => handleDeleteReview(r.id || r._id)}
                                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                          title="Delete Review"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ));
                              })()}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab: Subscriptions */}
              {activeTab === 'subscriptions' && (
                <div className="flex flex-col gap-6 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#3A2E26]/10 pb-4">
                    <div>
                      <h2 className="text-xl font-bold tracking-tight uppercase text-[#3A2E26] font-sans">Subscriptions Manager</h2>
                      <p className="text-xs text-[#3A2E26]/60">Manage customer soap recurring orders and check schedules</p>
                    </div>
                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-[#3A2E26]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input 
                        type="text"
                        placeholder="Search subscriptions..."
                        value={subSearch}
                        onChange={(e) => setSubSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-white border border-[#3A2E26]/10 rounded-2xl text-xs focus:outline-none focus:border-[#3A2E26] transition-colors font-medium"
                      />
                    </div>
                  </div>

                  {/* Stats Summary Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-3xl border border-[#3A2E26]/10 shadow-sm flex items-center gap-5 hover:shadow-md transition-all duration-300">
                      <div className="w-12 h-12 rounded-2xl bg-green-50 text-green-700 flex items-center justify-center shrink-0">
                        <CheckCircle className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-[#3A2E26]/50 uppercase tracking-widest">Active Subscriptions</p>
                        <h3 className="text-xl font-bold tracking-tight text-[#3A2E26] mt-1">
                          {subscriptions.filter(s => s.status === 'active').length}
                        </h3>
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-3xl border border-[#3A2E26]/10 shadow-sm flex items-center gap-5 hover:shadow-md transition-all duration-300">
                      <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                        <Clock className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-[#3A2E26]/50 uppercase tracking-widest">Paused Subscriptions</p>
                        <h3 className="text-xl font-bold tracking-tight text-[#3A2E26] mt-1">
                          {subscriptions.filter(s => s.status === 'paused').length}
                        </h3>
                      </div>
                    </div>
                  </div>

                  {/* Subscriptions Data Table */}
                  <div className="bg-white rounded-3xl border border-[#3A2E26]/10 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-[#3A2E26]/5 border-b border-[#3A2E26]/10 text-[10px] font-bold uppercase tracking-widest text-[#3A2E26]/60">
                            <th className="p-4 pl-6">Order / Sub ID</th>
                            <th className="p-4">Customer Details</th>
                            <th className="p-4">Soap Pack Size</th>
                            <th className="p-4">Cycle Frequency</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Next Delivery</th>
                            <th className="p-4 pr-6 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#3A2E26]/10 text-xs">
                          {(() => {
                            const filtered = subscriptions.filter(sub => {
                              const sLower = subSearch.toLowerCase();
                              return (
                                sub.subscriptionId?.toLowerCase().includes(sLower) ||
                                sub.customerName?.toLowerCase().includes(sLower) ||
                                sub.customerEmail?.toLowerCase().includes(sLower) ||
                                sub.user_email?.toLowerCase().includes(sLower) ||
                                sub.customerPhone?.toLowerCase().includes(sLower)
                              );
                            });

                            if (filtered.length === 0) {
                              return (
                                <tr>
                                  <td colSpan="7" className="p-8 text-center text-[#3A2E26]/50 font-medium">
                                    No matching subscription records found.
                                  </td>
                                </tr>
                              );
                            }

                            return filtered.map((sub, idx) => {
                              let nextDelivery = 'N/A';
                              if (sub.next_delivery_date && sub.status === 'active') {
                                try {
                                  const date = new Date(sub.next_delivery_date);
                                  nextDelivery = date.toLocaleDateString('en-IN', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                    timeZone: 'Asia/Kolkata'
                                  });
                                } catch {
                                  nextDelivery = 'Next Cycle';
                                }
                              } else if (sub.status === 'paused') {
                                nextDelivery = 'Paused';
                              } else if (sub.status === 'completed') {
                                nextDelivery = 'Completed';
                              }

                              return (
                                <tr key={idx} className="hover:bg-[#3A2E26]/5 transition-colors">
                                  <td className="p-4 pl-6 align-middle font-bold text-[#3A2E26]">{sub.subscriptionId}</td>
                                  <td className="p-4 align-middle">
                                    <div className="font-bold text-[#3A2E26]">{sub.customerName}</div>
                                    <div className="text-[10px] text-gray-400 mt-0.5">{sub.customerEmail || sub.user_email} &bull; {sub.customerPhone}</div>
                                  </td>
                                  <td className="p-4 align-middle font-bold text-gray-700">{sub.soapsPerMonth} Soaps/Month ({sub.durationMonths} Mo.)</td>
                                  <td className="p-4 align-middle uppercase font-bold text-[10px] text-amber-700 tracking-wider">
                                    {sub.deliveryFrequency === 'every_3_months' ? 'Every 3 Months' : 'Every Month'}
                                  </td>
                                  <td className="p-4 align-middle">
                                    {sub.status === 'active' ? (
                                      <span className="px-2.5 py-0.5 bg-green-50 text-green-700 border border-green-200 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                        Active
                                      </span>
                                    ) : sub.status === 'paused' ? (
                                      <span className="px-2.5 py-0.5 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                        Paused
                                      </span>
                                    ) : sub.status === 'completed' ? (
                                      <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                        Completed
                                      </span>
                                    ) : (
                                      <span className="px-2.5 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                        Cancelled
                                      </span>
                                    )}
                                  </td>
                                  <td className="p-4 align-middle font-semibold text-gray-500">
                                    {nextDelivery}
                                    <div className="text-[10px] text-gray-400 mt-0.5">Remaining: {sub.remaining_deliveries}/{sub.total_deliveries}</div>
                                  </td>
                                  <td className="p-4 pr-6 align-middle text-right">
                                    <div className="flex justify-end items-center gap-2">
                                      {sub.status === 'active' && (
                                        <button
                                          onClick={() => handleUpdateSubscriptionStatus(sub.subscriptionId, 'paused')}
                                          className="px-2.5 py-1 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                                        >
                                          Pause
                                        </button>
                                      )}
                                      {sub.status === 'paused' && (
                                        <button
                                          onClick={() => handleUpdateSubscriptionStatus(sub.subscriptionId, 'active')}
                                          className="px-2.5 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                                        >
                                          Resume
                                        </button>
                                      )}
                                      {sub.status !== 'cancelled' && sub.status !== 'completed' && (
                                        <button
                                          onClick={() => handleUpdateSubscriptionStatus(sub.subscriptionId, 'cancelled')}
                                          className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                                        >
                                          Cancel
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              );
                            });
                          })()}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Subscription System Configuration */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-[#3A2E26]/10 pb-2">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70">Subscription System Configuration</h3>
                      <button
                        type="button"
                        onClick={async () => {
                          setSaving(true);
                          try {
                            await updateSiteSettings(settingsForm, token);
                            showNotification('Subscription configuration saved successfully!', 'success');
                            if (onUpdateSettings) onUpdateSettings();
                          } catch (err) {
                            showNotification(err.message || 'Failed to save configuration', 'error');
                          } finally {
                            setSaving(false);
                          }
                        }}
                        disabled={saving}
                        className="px-4 py-1.5 bg-[#3A2E26] hover:bg-[#2A201A] disabled:opacity-50 text-white rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        {saving ? 'Saving...' : 'Save Configuration'}
                      </button>
                    </div>
                    
                    <div className="space-y-4 text-[#3A2E26]">
                      {/* Subscription Active Toggle */}
                      <label className="flex items-center gap-3 text-sm font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settingsForm.subscription_active !== false}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            subscription_active: e.target.checked
                          })}
                          className="w-4 h-4 text-[#7A8B6F] border-gray-300 rounded focus:ring-[#7A8B6F]"
                        />
                        <span>Enable Subscription System storefront-wide</span>
                      </label>

                      {/* Durations (Months) */}
                      <div className="space-y-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70">
                          Subscription Plan Durations (Select Months)
                        </label>
                        <div className="flex flex-wrap gap-2 items-center">
                          {(() => {
                            const allD = Array.from(new Set([3, 6, 12, ...(settingsForm.subscription_durations || [])])).sort((a, b) => a - b);
                            return allD.map(m => {
                              const active = (settingsForm.subscription_durations || []).includes(m);
                              return (
                                <button
                                  type="button"
                                  key={m}
                                  onClick={() => {
                                    const current = settingsForm.subscription_durations || [];
                                    const next = active ? current.filter(x => x !== m) : [...current, m];
                                    setSettingsForm({ ...settingsForm, subscription_durations: next.sort((a, b) => a - b) });
                                  }}
                                  className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all border cursor-pointer ${
                                    active 
                                      ? 'bg-[#3A2E26] text-white border-[#3A2E26] shadow-sm' 
                                      : 'bg-[#FDFBF7] text-[#3A2E26] border-[#E6D5C3]/50 hover:bg-[#3A2E26]/5'
                                  }`}
                                >
                                  {m} Months
                                </button>
                              );
                            });
                          })()}

                          {/* Inline manual addition input */}
                          <div className="flex items-center gap-1.5 ml-1 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl px-3 py-1.5">
                            <input
                              type="number"
                              min="1"
                              placeholder="Add custom months..."
                              value={customDuration}
                              onChange={(e) => setCustomDuration(e.target.value)}
                              className="w-20 text-xs font-bold bg-transparent border-none focus:outline-none text-[#3A2E26]"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const val = parseInt(customDuration);
                                if (!val || val <= 0) return;
                                const current = settingsForm.subscription_durations || [];
                                if (!current.includes(val)) {
                                  setSettingsForm({
                                    ...settingsForm,
                                    subscription_durations: [...current, val].sort((a, b) => a - b)
                                  });
                                }
                                setCustomDuration('');
                              }}
                              className="text-[10px] font-bold text-[#7A8B6F] hover:underline uppercase tracking-wider cursor-pointer border-none bg-transparent"
                            >
                              + Add
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Frequencies (delivery cycle) */}
                      <div className="space-y-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70">
                          Active Delivery Frequencies Options (Select Cycles)
                        </label>
                        <div className="flex flex-wrap gap-2 items-center">
                          {(() => {
                            const allF = Array.from(new Set(['monthly', 'every_3_months', ...(settingsForm.subscription_frequencies || [])]));
                            return allF.map(f => {
                              const active = (settingsForm.subscription_frequencies || []).includes(f);
                              
                              let label = f === 'monthly' ? 'Every Month' : 'Every 3 Months';
                              if (f !== 'monthly' && f !== 'every_3_months') {
                                label = f.split('_')
                                  .map(w => w.charAt(0).toUpperCase() + w.slice(1))
                                  .join(' ');
                              }

                              return (
                                <button
                                  type="button"
                                  key={f}
                                  onClick={() => {
                                    const current = settingsForm.subscription_frequencies || [];
                                    const next = active ? current.filter(x => x !== f) : [...current, f];
                                    setSettingsForm({ ...settingsForm, subscription_frequencies: next });
                                  }}
                                  className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all border cursor-pointer ${
                                    active 
                                      ? 'bg-[#3A2E26] text-white border-[#3A2E26] shadow-sm' 
                                      : 'bg-[#FDFBF7] text-[#3A2E26] border-[#E6D5C3]/50 hover:bg-[#3A2E26]/5'
                                  }`}
                                >
                                  {label}
                                </button>
                              );
                            });
                          })()}

                          {/* Inline manual frequency addition */}
                          <div className="flex items-center gap-1.5 ml-1 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl px-3 py-1.5">
                            <span className="text-xs text-[#3A2E26]/60">Every</span>
                            <input
                              type="number"
                              min="1"
                              max="12"
                              placeholder="Months"
                              value={customFreq}
                              onChange={(e) => setCustomFreq(e.target.value)}
                              className="w-12 text-xs font-bold bg-transparent border-none focus:outline-none text-[#3A2E26] text-center"
                            />
                            <span className="text-xs text-[#3A2E26]/60">Months</span>
                            <button
                              type="button"
                              onClick={() => {
                                const val = parseInt(customFreq);
                                if (!val || val <= 0) return;
                                const freqKey = val === 1 ? 'monthly' : `every_${val}_months`;
                                const current = settingsForm.subscription_frequencies || [];
                                if (!current.includes(freqKey)) {
                                  setSettingsForm({
                                    ...settingsForm,
                                    subscription_frequencies: [...current, freqKey]
                                  });
                                }
                                setCustomFreq('');
                              }}
                              className="text-[10px] font-bold text-[#7A8B6F] hover:underline uppercase tracking-wider cursor-pointer border-none bg-transparent"
                            >
                              + Add
                            </button>
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Subscription Offers / Plans Manager */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4 mt-6">
                    <div className="flex items-center justify-between border-b border-[#3A2E26]/10 pb-2 flex-wrap gap-2">
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70 font-sans">Subscription Offers & Plans</h3>
                        <p className="text-[11px] text-[#3A2E26]/50 mt-0.5">Configure specific duration and frequency packages with custom discounts</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            setSaving(true);
                            try {
                              await updateSiteSettings(settingsForm, token);
                              showNotification('Subscription offers saved successfully!', 'success');
                              if (onUpdateSettings) onUpdateSettings();
                            } catch (err) {
                              showNotification(err.message || 'Failed to save offers', 'error');
                            } finally {
                              setSaving(false);
                            }
                          }}
                          disabled={saving}
                          className="px-3.5 py-1.5 bg-[#3A2E26] hover:bg-[#2A201A] text-white text-xs font-bold rounded-xl transition-all cursor-pointer border-none disabled:opacity-50"
                        >
                          {saving ? 'Saving...' : 'Save Offers & Plans'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const currentOffers = settingsForm.subscription_offers || [];
                            const newId = `offer_${Date.now()}`;
                            setSettingsForm({
                              ...settingsForm,
                              subscription_offers: [
                                ...currentOffers,
                                {
                                  id: newId,
                                  name: 'New Subscription Offer',
                                  durationMonths: 6,
                                  deliveryFrequency: 'monthly',
                                  discountPct: 15.0,
                                  active: true
                                }
                              ]
                            });
                          }}
                          className="px-3.5 py-1.5 bg-[#7A8B6F] hover:bg-[#68785c] text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1 shrink-0 border-none"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Offer/Plan
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {(!settingsForm.subscription_offers || settingsForm.subscription_offers.length === 0) ? (
                        <p className="text-xs text-[#3A2E26]/60 italic py-2">No custom subscription offers configured. Default plans will be shown.</p>
                      ) : (
                        settingsForm.subscription_offers.map((offer, idx) => (
                          <div key={offer.id || idx} className="p-4 bg-[#FDFBF7] rounded-2xl border border-[#E6D5C3]/40 space-y-3 relative text-[#3A2E26]">
                            <div className="absolute top-4 right-4 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = [...settingsForm.subscription_offers];
                                  updated[idx] = { ...updated[idx], active: offer.active === false };
                                  setSettingsForm({ ...settingsForm, subscription_offers: updated });
                                }}
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all border-none cursor-pointer flex items-center gap-1.5 ${
                                  offer.active !== false
                                    ? 'bg-[#7A8B6F]/10 text-[#7A8B6F] hover:bg-[#7A8B6F]/20'
                                    : 'bg-red-50 text-red-500 hover:bg-red-100'
                                }`}
                                title={offer.active !== false ? 'Click to Inactivate' : 'Click to Activate'}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${offer.active !== false ? 'bg-[#7A8B6F]' : 'bg-red-500 animate-pulse'}`} />
                                {offer.active !== false ? 'Active' : 'Inactive'}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  const updated = (settingsForm.subscription_offers || []).filter((_, i) => i !== idx);
                                  setSettingsForm({ ...settingsForm, subscription_offers: updated });
                                }}
                                className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-lg transition-colors border-none bg-transparent cursor-pointer"
                                title="Delete Offer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pr-8">
                              <div className="sm:col-span-2 md:col-span-3">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/50 mb-1">Offer Name</label>
                                <input
                                  type="text"
                                  required
                                  value={offer.name || ''}
                                  onChange={(e) => {
                                    const updated = [...settingsForm.subscription_offers];
                                    updated[idx] = { ...updated[idx], name: e.target.value };
                                    setSettingsForm({ ...settingsForm, subscription_offers: updated });
                                  }}
                                  placeholder="e.g. 6 Month Starter Subscription"
                                  className="w-full px-3 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-xs font-bold text-[#3A2E26] focus:outline-none focus:border-[#3A2E26]"
                                />
                              </div>

                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/50 mb-1">Duration (Months)</label>
                                <input
                                  type="number"
                                  required
                                  min="1"
                                  value={offer.durationMonths !== undefined ? offer.durationMonths : ''}
                                  onChange={(e) => {
                                    const updated = [...settingsForm.subscription_offers];
                                    updated[idx] = { ...updated[idx], durationMonths: e.target.value === '' ? '' : (parseInt(e.target.value) || 1) };
                                    setSettingsForm({ ...settingsForm, subscription_offers: updated });
                                  }}
                                  className="w-full px-3 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-xs font-bold text-[#3A2E26]"
                                />
                              </div>

                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/50 mb-1">Delivery Frequency</label>
                                <select
                                  value={offer.deliveryFrequency || 'monthly'}
                                  onChange={(e) => {
                                    const updated = [...settingsForm.subscription_offers];
                                    updated[idx] = { ...updated[idx], deliveryFrequency: e.target.value };
                                    setSettingsForm({ ...settingsForm, subscription_offers: updated });
                                  }}
                                  className="w-full px-3 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-xs font-bold text-[#3A2E26]"
                                >
                                  {(settingsForm.subscription_frequencies || ['monthly', 'every_3_months']).map(freq => (
                                    <option key={freq} value={freq}>
                                      {freq === 'monthly' ? 'Every Month (Monthly)' : freq === 'every_3_months' ? 'Every 3 Months' : freq.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/50 mb-1">Offer Discount (%)</label>
                                <input
                                  type="number"
                                  required
                                  min="0"
                                  max="100"
                                  step="0.5"
                                  value={offer.discountPct !== undefined ? offer.discountPct : ''}
                                  onChange={(e) => {
                                    const updated = [...settingsForm.subscription_offers];
                                    updated[idx] = { ...updated[idx], discountPct: e.target.value === '' ? '' : (parseFloat(e.target.value) || 0.0) };
                                    setSettingsForm({ ...settingsForm, subscription_offers: updated });
                                  }}
                                  className="w-full px-3 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-xs font-bold text-[#3A2E26]"
                                />
                              </div>
                            </div>

                            {(() => {
                              const singleProd = products.find(p => p.id === 'single') || { basePrice: 299 };
                              const baseVal = parseFloat(singleProd.basePrice) || 299;
                              const disc = parseFloat(offer.discountPct) || 0;
                              const duration = parseInt(offer.durationMonths) || 1;
                              const unitPrice = baseVal * (1 - disc / 100);
                              
                              return (
                                <div className="p-3 bg-[#7A8B6F]/5 rounded-xl border border-[#7A8B6F]/20 text-[11px] text-[#3A2E26]/80 space-y-1.5 font-medium">
                                  <div className="font-extrabold text-[#7A8B6F] uppercase tracking-wider text-[10px]">
                                    Live Calculator Preview (Based on ₹{baseVal} single soap base price):
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="bg-white/60 p-2 rounded-lg border border-[#E6D5C3]/30">
                                      <div className="font-bold text-[#3A2E26]">1 Soap / Month</div>
                                      <div>Unit Price: <span className="font-bold text-[#7A8B6F]">₹{unitPrice.toFixed(2)}</span> / soap</div>
                                      <div>Delivery cost: <span className="font-bold">₹{(unitPrice * (offer.deliveryFrequency === 'every_3_months' ? 3 : 1)).toFixed(2)}</span></div>
                                      <div className="text-[10px] text-gray-500 mt-0.5">Total Plan Cost: ₹{(unitPrice * duration).toFixed(2)} over {duration} months</div>
                                    </div>
                                    <div className="bg-white/60 p-2 rounded-lg border border-[#E6D5C3]/30">
                                      <div className="font-bold text-[#3A2E26]">3 Soaps / Month</div>
                                      <div>Unit Price: <span className="font-bold text-[#7A8B6F]">₹{unitPrice.toFixed(2)}</span> / soap</div>
                                      <div>Delivery cost: <span className="font-bold">₹{(unitPrice * 3 * (offer.deliveryFrequency === 'every_3_months' ? 3 : 1)).toFixed(2)}</span></div>
                                      <div className="text-[10px] text-gray-500 mt-0.5">Total Plan Cost: ₹{(unitPrice * 3 * duration).toFixed(2)} over {duration} months</div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })()}

                            <div className="flex items-center gap-2 pt-1.5 border-t border-[#E6D5C3]/20">
                              <label className="flex items-center gap-2 text-xs text-[#3A2E26]/70 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={offer.active !== false}
                                  onChange={(e) => {
                                    const updated = [...settingsForm.subscription_offers];
                                    updated[idx] = { ...updated[idx], active: e.target.checked };
                                    setSettingsForm({ ...settingsForm, subscription_offers: updated });
                                  }}
                                  className="w-3.5 h-3.5 text-[#7A8B6F] border-gray-300 rounded focus:ring-[#7A8B6F]"
                                />
                                <span>Active Offer (Show on Storefront)</span>
                              </label>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Storefront Subscription & Selector Section Header CRUD */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4 mt-6">
                    <div className="flex items-center justify-between border-b border-[#3A2E26]/10 pb-2">
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70">Subscription & Selector Header Content</h3>
                        <p className="text-[11px] text-[#3A2E26]/50 mt-0.5">Customize badges, titles, descriptions, and product info displayed on the batch selector</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          setSaving(true);
                          try {
                            await updateSiteSettings(settingsForm, token);
                            showNotification('Header & section content saved successfully!', 'success');
                            if (onUpdateSettings) onUpdateSettings();
                          } catch (err) {
                            showNotification(err.message || 'Failed to save header content', 'error');
                          } finally {
                            setSaving(false);
                          }
                        }}
                        disabled={saving}
                        className="px-4 py-1.5 bg-[#3A2E26] hover:bg-[#2A201A] disabled:opacity-50 text-white rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        {saving ? 'Saving...' : 'Save Header Content'}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Section Badge Label</label>
                        <input
                          type="text"
                          value={settingsForm.product_selector_header?.badge || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            product_selector_header: { ...(settingsForm.product_selector_header || {}), badge: e.target.value }
                          })}
                          placeholder="e.g. Choose Your Ritual"
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Section Main Heading</label>
                        <input
                          type="text"
                          value={settingsForm.product_selector_header?.title || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            product_selector_header: { ...(settingsForm.product_selector_header || {}), title: e.target.value }
                          })}
                          placeholder="e.g. Select Your Handmade Batch"
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Section Subtitle / Description</label>
                        <AutoResizeTextarea
                          rows="2"
                          value={settingsForm.product_selector_header?.description || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            product_selector_header: { ...(settingsForm.product_selector_header || {}), description: e.target.value }
                          })}
                          placeholder="e.g. Handcrafted with organic botanical butter and essential oils. Stock up and save more per bar."
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Product Category / Sub-Badge</label>
                        <input
                          type="text"
                          value={settingsForm.product_selector_header?.product_badge || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            product_selector_header: { ...(settingsForm.product_selector_header || {}), product_badge: e.target.value }
                          })}
                          placeholder="e.g. LUXURY BATH ELEMENT"
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Product Title / Name</label>
                        <input
                          type="text"
                          value={settingsForm.product_selector_header?.product_title || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            product_selector_header: { ...(settingsForm.product_selector_header || {}), product_title: e.target.value }
                          })}
                          placeholder="e.g. Hausmade™ Kesar Soap"
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Weight / Size Badge</label>
                        <input
                          type="text"
                          value={settingsForm.product_selector_header?.weight_badge || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            product_selector_header: { ...(settingsForm.product_selector_header || {}), weight_badge: e.target.value }
                          })}
                          placeholder="e.g. 75g Bar"
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Rating & Review Counter Text</label>
                        <input
                          type="text"
                          value={settingsForm.product_selector_header?.rating_text || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            product_selector_header: { ...(settingsForm.product_selector_header || {}), rating_text: e.target.value }
                          })}
                          placeholder="e.g. 4.9 ★ · 480+ Happy Glow Reviews"
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Product Description</label>
                        <AutoResizeTextarea
                          rows="3"
                          value={settingsForm.product_selector_header?.product_description || ''}
                          onChange={(e) => setSettingsForm({
                            ...settingsForm,
                            product_selector_header: { ...(settingsForm.product_selector_header || {}), product_description: e.target.value }
                          })}
                          placeholder="e.g. A purely handmade cleansing bar infused with real saffron extract..."
                          className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Storefront Section & Product Gallery Images CRUD */}
                  <div className="bg-white rounded-3xl p-6 border border-[#3A2E26]/10 shadow-sm space-y-4 mt-6">
                    <div className="flex items-center justify-between border-b border-[#3A2E26]/10 pb-2 flex-wrap gap-2">
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-[#3A2E26]/70">Storefront Section Gallery Images</h3>
                        <p className="text-[11px] text-[#3A2E26]/50 mt-0.5">Upload, add, edit, or remove images shown in the section gallery (Product box, Workshop, etc.)</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            setSaving(true);
                            try {
                              await updateSiteSettings(settingsForm, token);
                              showNotification('Gallery images saved successfully!', 'success');
                              if (onUpdateSettings) onUpdateSettings();
                            } catch (err) {
                              showNotification(err.message || 'Failed to save gallery images', 'error');
                            } finally {
                              setSaving(false);
                            }
                          }}
                          disabled={saving}
                          className="px-4 py-1.5 bg-[#3A2E26] hover:bg-[#2A201A] disabled:opacity-50 text-white rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          {saving ? 'Saving...' : 'Save Gallery Images'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const current = settingsForm.product_selector_images || [];
                            setSettingsForm({
                              ...settingsForm,
                              product_selector_images: [
                                ...current,
                                { src: '/images/soap-hero.png', alt: 'Hausmade Soap Gallery Image' }
                              ]
                            });
                          }}
                          className="px-3.5 py-1.5 bg-[#7A8B6F] hover:bg-[#68785c] text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1 shrink-0 border-none"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Gallery Image
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {(!settingsForm.product_selector_images || settingsForm.product_selector_images.length === 0) ? (
                        <p className="text-xs text-[#3A2E26]/60 italic py-2">No gallery images added yet. Click "Add Gallery Image" above to upload images.</p>
                      ) : (
                        settingsForm.product_selector_images.map((imgItem, idx) => (
                          <div key={idx} className="p-4 bg-[#FDFBF7] rounded-2xl border border-[#E6D5C3]/40 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between text-[#3A2E26]">
                            <div className="flex items-center gap-4 flex-1 min-w-0">
                              <img
                                src={imgItem.src || '/images/soap-hero.png'}
                                alt={imgItem.alt || 'Gallery thumbnail'}
                                className="w-16 h-16 object-cover rounded-xl border border-[#3A2E26]/10 shrink-0 bg-white"
                                onError={(e) => { e.target.src = '/images/soap-hero.png'; }}
                              />
                              <div className="flex-1 space-y-2 min-w-0">
                                <ImageUploader
                                  label={`Image #${idx + 1}`}
                                  value={imgItem.src || ''}
                                  onChange={(url) => {
                                    const updated = [...(settingsForm.product_selector_images || [])];
                                    updated[idx] = { ...updated[idx], src: url };
                                    setSettingsForm({ ...settingsForm, product_selector_images: updated });
                                  }}
                                  showNotification={showNotification}
                                  isSaving={saving}
                                  setIsSaving={setSaving}
                                />
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const updated = (settingsForm.product_selector_images || []).filter((_, i) => i !== idx);
                                setSettingsForm({ ...settingsForm, product_selector_images: updated });
                              }}
                              className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition-colors cursor-pointer border-none bg-transparent shrink-0 self-end sm:self-center"
                              title="Delete Gallery Image"
                            >
                              <Trash2 className="w-4.5 h-4.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'targets' && (
                <div className="flex flex-col gap-8 animate-fadeIn">
                  {/* Title Bar */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#3A2E26]/10 pb-4">
                    <div>
                      <h2 className="text-xl font-bold tracking-tight uppercase text-[#3A2E26] font-sans">Sales Targets & Performance</h2>
                      <p className="text-xs text-[#3A2E26]/60">Establish custom campaign milestones, track date-range sales performance vs objectives</p>
                    </div>
                  </div>

                  {/* Summary Cards */}
                  {(() => {
                    const totalTargets = targetsData.targets?.length || 0;
                    const highestTarget = targetsData.targets?.length > 0 ? Math.max(...targetsData.targets.map(t => t.target)) : 0;
                    const totalTargetSalesVal = targetsData.targets?.reduce((sum, t) => sum + t.target, 0) || 0;
                    const totalActualSalesVal = targetsData.targets?.reduce((sum, t) => sum + t.actual_sales, 0) || 0;

                    return (
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Targets Count Card */}
                        <div className="bg-[#FDFBF7] border border-[#E6D5C3]/40 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-[#7A8B6F] block mb-1">
                              Target Campaigns
                            </span>
                            <h3 className="text-lg font-bold text-[#3A2E26]">
                              Active Milestones
                            </h3>
                            <div className="mt-6 flex items-baseline gap-2">
                              <span className="text-3xl font-extrabold text-[#3A2E26]">{totalTargets}</span>
                              <span className="text-xs text-[#3A2E26]/60">defined targets</span>
                            </div>
                            <div className="mt-1 text-xs text-[#3A2E26]/60 font-semibold">
                              Highest Target: <span className="text-[#3A2E26]">{formatCurrency(highestTarget)}</span>
                            </div>
                          </div>
                        </div>

                        {/* Overall Progress Card */}
                        <div className="bg-[#FDFBF7] border border-[#E6D5C3]/40 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-[#7A8B6F] block mb-1">
                              Aggregated Performance
                            </span>
                            <h3 className="text-lg font-bold text-[#3A2E26]">
                              Total Target Sales
                            </h3>
                            <div className="mt-6 flex items-baseline gap-2">
                              <span className="text-3xl font-extrabold text-[#3A2E26]">{formatCurrency(totalActualSalesVal)}</span>
                              <span className="text-xs text-[#3A2E26]/60">actual sales</span>
                            </div>
                            <div className="mt-1 text-xs text-[#3A2E26]/60 font-semibold">
                              Target Value: <span className="text-[#3A2E26]">{formatCurrency(totalTargetSalesVal)}</span>
                            </div>
                            
                            {/* Aggregated Progress Bar */}
                            <div className="mt-4">
                              <div className="w-full bg-[#3A2E26]/5 h-2 rounded-full overflow-hidden border border-[#3A2E26]/5">
                                <div 
                                  className="h-full bg-[#7A8B6F] rounded-full transition-all duration-500"
                                  style={{ width: `${Math.min((totalActualSalesVal / (totalTargetSalesVal || 1)) * 100, 100)}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Add Sales Target Form Card */}
                        <div className="bg-[#FDFBF7] border border-[#E6D5C3]/40 rounded-3xl p-6 shadow-sm">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-[#7A8B6F] block mb-1">
                            Configuration Panel
                          </span>
                          <h3 className="text-lg font-bold text-[#3A2E26] mb-4">
                            Create Sales Target
                          </h3>

                          <form onSubmit={handleSaveTarget} className="space-y-4">
                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/50 mb-1">Target Name</label>
                              <input
                                type="text"
                                required
                                placeholder="e.g. Monsoon Special Promo"
                                value={targetForm.name}
                                onChange={(e) => setTargetForm({ ...targetForm, name: e.target.value })}
                                className="w-full px-3 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-xs font-bold text-[#3A2E26] focus:outline-none focus:border-[#3A2E26]"
                              />
                            </div>
                            
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/50 mb-1">Start Date</label>
                                <input
                                  type="date"
                                  required
                                  value={targetForm.start_date}
                                  onChange={(e) => setTargetForm({ ...targetForm, start_date: e.target.value })}
                                  className="w-full px-3 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-xs font-bold text-[#3A2E26] focus:outline-none focus:border-[#3A2E26]"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/50 mb-1">End Date</label>
                                <input
                                  type="date"
                                  required
                                  value={targetForm.end_date}
                                  onChange={(e) => setTargetForm({ ...targetForm, end_date: e.target.value })}
                                  className="w-full px-3 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-xs font-bold text-[#3A2E26] focus:outline-none focus:border-[#3A2E26]"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/50 mb-1">Target Sales (INR)</label>
                              <div className="relative">
                                <span className="absolute left-3 top-2 text-xs text-[#3A2E26]/60 font-bold">₹</span>
                                <input
                                  type="number"
                                  required
                                  min="1"
                                  step="0.01"
                                  placeholder="E.g. 50000"
                                  value={targetForm.target}
                                  onChange={(e) => setTargetForm({ ...targetForm, target: e.target.value })}
                                  className="w-full pl-7 pr-3 py-2 bg-white border border-[#E6D5C3]/40 rounded-xl text-xs font-bold text-[#3A2E26] focus:outline-none focus:border-[#3A2E26]"
                                />
                              </div>
                            </div>

                            <button
                              type="submit"
                              disabled={saving}
                              className="w-full py-2.5 bg-[#7A8B6F] hover:bg-[#68785c] text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-sm cursor-pointer disabled:opacity-50"
                            >
                              {saving ? 'Creating...' : 'Add Sales Target'}
                            </button>
                          </form>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Targets List */}
                  <div className="bg-white rounded-3xl border border-[#3A2E26]/10 shadow-sm p-6">
                    <div>
                      <h3 className="text-sm font-bold uppercase text-[#3A2E26] mb-1">Active Sales Targets</h3>
                      <p className="text-[10px] text-[#3A2E26]/60 mb-4">Manage and monitor custom target date periods</p>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#3A2E26]/5 border-b border-[#3A2E26]/10 text-[10px] font-bold uppercase tracking-widest text-[#3A2E26]/60">
                            <th className="p-4 pl-6">Campaign / Target Name</th>
                            <th className="p-4">Target Period</th>
                            <th className="p-4 text-right">Target Sales</th>
                            <th className="p-4 text-right">Actual Sales</th>
                            <th className="p-4 text-right">Difference</th>
                            <th className="p-4 text-center">Progress</th>
                            <th className="p-4 pr-6 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#3A2E26]/10 text-xs">
                          {targetsData && targetsData.targets && targetsData.targets.length > 0 ? (
                            targetsData.targets.map((item, idx) => {
                              const isGoalAchieved = item.percentage >= 100;
                              const isGoodProgress = item.percentage >= 75;
                              
                              return (
                                <tr key={item.id || idx} className="hover:bg-[#3A2E26]/5 transition-colors">
                                  <td className="p-4 pl-6 align-middle font-bold text-[#3A2E26]">{item.name}</td>
                                  <td className="p-4 align-middle text-gray-500 font-semibold">
                                    {new Date(item.start_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} to{' '}
                                    {new Date(item.end_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                  </td>
                                  <td className="p-4 align-middle text-right font-bold text-[#3A2E26]">
                                    {formatCurrency(item.target)}
                                  </td>
                                  <td className="p-4 align-middle text-right font-bold text-green-700">
                                    {formatCurrency(item.actual_sales)}
                                  </td>
                                  <td className={`p-4 align-middle text-right font-bold ${item.difference >= 0 ? 'text-[#7A8B6F]' : 'text-red-500'}`}>
                                    {item.difference >= 0 ? '+' : ''}{formatCurrency(item.difference)}
                                  </td>
                                  <td className="p-4 align-middle">
                                    <div className="flex flex-col items-center gap-1">
                                      <span className={`text-[10px] font-bold ${isGoalAchieved ? 'text-[#7A8B6F]' : isGoodProgress ? 'text-[#3A2E26]' : 'text-red-500'}`}>
                                        {item.percentage.toFixed(1)}%
                                      </span>
                                      <div className="w-20 h-1.5 bg-[#3A2E26]/5 rounded-full overflow-hidden border border-[#3A2E26]/5">
                                        <div 
                                          className={`h-full rounded-full ${isGoalAchieved ? 'bg-[#7A8B6F]' : isGoodProgress ? 'bg-[#3A2E26]' : 'bg-red-500'}`}
                                          style={{ width: `${Math.min(item.percentage, 100)}%` }}
                                        />
                                      </div>
                                    </div>
                                  </td>
                                  <td className="p-4 pr-6 align-middle text-right">
                                    <button
                                      onClick={() => handleDeleteTarget(item.id)}
                                      className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer border-none bg-transparent"
                                      title="Delete target campaign"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })
                          ) : (
                            <tr>
                              <td colSpan="7" className="p-8 text-center text-[#3A2E26]/50">
                                No sales targets defined yet. Use the configuration panel to create one.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                    {/* Pagination Bar */}
                    {ordersTotal > 0 && (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-[#3A2E26]/10 bg-[#3A2E26]/[0.02] text-xs">
                        <div className="flex items-center gap-3 text-[#3A2E26]/70 font-semibold">
                          <span>
                            Showing {((ordersPage - 1) * ordersPerPage) + 1}–{Math.min(ordersPage * ordersPerPage, ordersTotal)} of {ordersTotal} orders
                          </span>
                          <select
                            value={ordersPerPage}
                            onChange={(e) => {
                              const nextLimit = Number(e.target.value);
                              setOrdersPerPage(nextLimit);
                              setOrdersPage(1);
                            }}
                            className="bg-white border border-[#3A2E26]/15 rounded-lg px-2 py-1 text-xs font-bold text-[#3A2E26] cursor-pointer outline-none"
                          >
                            <option value={25}>25 / page</option>
                            <option value={50}>50 / page</option>
                            <option value={100}>100 / page</option>
                          </select>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={ordersPage <= 1 || ordersLoading}
                            onClick={() => fetchPaginatedOrders(ordersPage - 1, ordersPerPage)}
                            className="px-3 py-1.5 rounded-lg border border-[#3A2E26]/15 bg-white text-[#3A2E26] font-bold disabled:opacity-40 hover:bg-[#3A2E26]/5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                          >
                            Prev
                          </button>
                          {Array.from({ length: ordersTotalPages }, (_, i) => i + 1)
                            .filter(p => p === 1 || p === ordersTotalPages || Math.abs(p - ordersPage) <= 1)
                            .reduce((acc, p, idx, arr) => {
                              if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
                              acc.push(p);
                              return acc;
                            }, [])
                            .map((item, idx) =>
                              item === '...' ? (
                                <span key={`ellipsis-${idx}`} className="px-2 text-[#3A2E26]/40 font-bold">...</span>
                              ) : (
                                <button
                                  key={item}
                                  type="button"
                                  disabled={ordersLoading}
                                  onClick={() => fetchPaginatedOrders(item, ordersPerPage)}
                                  className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer border ${
                                    ordersPage === item
                                      ? 'bg-[#3A2E26] text-white border-[#3A2E26]'
                                      : 'bg-white text-[#3A2E26] border-[#3A2E26]/15 hover:bg-[#3A2E26]/5'
                                  }`}
                                >
                                  {item}
                                </button>
                              )
                            )}
                          <button
                            type="button"
                            disabled={ordersPage >= ordersTotalPages || ordersLoading}
                            onClick={() => fetchPaginatedOrders(ordersPage + 1, ordersPerPage)}
                            className="px-3 py-1.5 rounded-lg border border-[#3A2E26]/15 bg-white text-[#3A2E26] font-bold disabled:opacity-40 hover:bg-[#3A2E26]/5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>



      {/* Coupon Edit / Add Modal */}
      {isCouponModalOpen && (
        <div className="fixed inset-0 bg-[#3A2E26]/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" onMouseDown={(e) => { if (e.target === e.currentTarget) setIsCouponModalOpen(false); }}>
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-[#E6D5C3]/40 shadow-2xl relative">
            <h3 className="text-xl font-bold mb-2 text-[#3A2E26]">
              {editingCoupon ? 'Edit Discount Coupon' : 'Create Promo Offer Coupon'}
            </h3>
            <p className="text-xs text-[#3A2E26]/60 mb-6">Configure custom checkout discount codes and active states.</p>

            <form onSubmit={handleSaveCoupon} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Coupon Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. EXTRA25"
                  disabled={!!editingCoupon}
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                  className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Coupon Type</label>
                <select
                  value={couponForm.type || 'percentage'}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCouponForm({
                      ...couponForm,
                      type: val,
                      discount: val === 'free_shipping' ? 0 : 15
                    });
                  }}
                  className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                >
                  <option value="percentage">Percentage Discount</option>
                  <option value="free_shipping">Free Shipping</option>
                </select>
              </div>

              {couponForm.type !== 'free_shipping' && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Discount Rate (1% to 100%)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="100"
                    step="1"
                    placeholder="e.g. 15 for 15% off"
                    value={couponForm.discount}
                    onChange={(e) => setCouponForm({ ...couponForm, discount: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                  />
                  <span className="text-[10px] text-green-700 font-bold block mt-1">Calculated value: {parseFloat(couponForm.discount || 0)}% off total price</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">Offer Description</label>
                <input
                  type="text"
                  placeholder="e.g. 15% discount for spring shopping spree"
                  value={couponForm.description}
                  onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-[#3A2E26] cursor-pointer py-1">
                  <input
                    type="checkbox"
                    checked={couponForm.lifetime}
                    onChange={(e) => setCouponForm({ ...couponForm, lifetime: e.target.checked })}
                    className="w-4 h-4 text-[#7A8B6F] border-gray-300 rounded focus:ring-[#7A8B6F]"
                  />
                  <span>Lifetime Coupon (Runs indefinitely without date limits)</span>
                </label>
              </div>

              {!couponForm.lifetime && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Start Date & Time</label>
                    <input
                      type="datetime-local"
                      required={!couponForm.lifetime}
                      value={couponForm.start_date}
                      onChange={(e) => setCouponForm({ ...couponForm, start_date: e.target.value })}
                      className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">End Date & Time</label>
                    <input
                      type="datetime-local"
                      required={!couponForm.lifetime}
                      value={couponForm.end_date}
                      onChange={(e) => setCouponForm({ ...couponForm, end_date: e.target.value })}
                      className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-[#3A2E26] cursor-pointer py-1">
                  <input
                    type="checkbox"
                    checked={couponForm.active}
                    onChange={(e) => setCouponForm({ ...couponForm, active: e.target.checked })}
                    className="w-4 h-4 text-[#7A8B6F] border-gray-300 rounded focus:ring-[#7A8B6F]"
                  />
                  <span>Coupon status is Active (Usable at Checkout)</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsCouponModalOpen(false)}
                  className="px-5 py-2.5 border border-[#E6D5C3] hover:bg-gray-50 text-[#3A2E26] font-bold text-sm rounded-2xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 bg-[#3A2E26] hover:bg-[#2A201A] text-white font-bold text-sm rounded-2xl shadow-sm transition-colors cursor-pointer flex items-center justify-center min-w-[5rem]"
                >
                  {saving ? 'Saving...' : 'Save Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Review Edit / Create Modal */}


      {/* Log Offline Sale Modal */}
      {onlineOrderForm && (
        <div className="fixed inset-0 bg-[#3A2E26]/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" onMouseDown={(e) => { if (e.target === e.currentTarget) setOnlineOrderForm(null); }}>
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 border border-[#E6D5C3]/40 shadow-2xl relative animate-scaleUp max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-2 text-[#3A2E26]">Edit Order ({onlineOrderForm.orderId})</h3>
            <p className="text-xs text-[#3A2E26]/60 mb-6">Update customer, address, items and pricing. Stock is adjusted automatically when item quantities change.</p>

            <form onSubmit={handleSaveOnlineOrder} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Customer Name *</label>
                  <input
                    required
                    type="text"
                    value={onlineOrderForm.fullName}
                    onChange={(e) => setOnlineOrderForm({ ...onlineOrderForm, fullName: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Phone *</label>
                  <input
                    required
                    type="text"
                    value={onlineOrderForm.phone}
                    onChange={(e) => setOnlineOrderForm({ ...onlineOrderForm, phone: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Email</label>
                  <input
                    type="email"
                    value={onlineOrderForm.email}
                    onChange={(e) => setOnlineOrderForm({ ...onlineOrderForm, email: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Address *</label>
                  <input
                    required
                    type="text"
                    value={onlineOrderForm.address}
                    onChange={(e) => setOnlineOrderForm({ ...onlineOrderForm, address: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">City *</label>
                  <input
                    required
                    type="text"
                    value={onlineOrderForm.city}
                    onChange={(e) => setOnlineOrderForm({ ...onlineOrderForm, city: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">State *</label>
                  <input
                    required
                    type="text"
                    value={onlineOrderForm.state}
                    onChange={(e) => setOnlineOrderForm({ ...onlineOrderForm, state: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Pincode *</label>
                  <input
                    required
                    type="text"
                    value={onlineOrderForm.pincode}
                    onChange={(e) => setOnlineOrderForm({ ...onlineOrderForm, pincode: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Order Date & Time</label>
                  <input
                    type="datetime-local"
                    value={onlineOrderForm.created_at}
                    onChange={(e) => setOnlineOrderForm({ ...onlineOrderForm, created_at: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans mb-0">Items *</label>
                  <button
                    type="button"
                    onClick={addOnlineOrderItem}
                    className="flex items-center gap-1 px-2.5 py-1 bg-[#7A8B6F]/10 hover:bg-[#7A8B6F]/20 text-[#7A8B6F] rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer border-none"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Item
                  </button>
                </div>
                <div className="space-y-2">
                  {onlineOrderForm.items.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-end bg-[#3A2E26]/5 p-3 rounded-2xl border border-[#3A2E26]/10">
                      <div className="col-span-12 sm:col-span-5">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/60 mb-1">Product</label>
                        <select
                          value={item.packId}
                          onChange={(e) => updateOnlineOrderItem(idx, { packId: e.target.value })}
                          className="w-full px-3 py-2 bg-white border border-[#E6D5C3]/50 rounded-xl text-xs focus:outline-none focus:border-[#3A2E26] font-sans"
                        >
                          {!products.some(p => p.id === item.packId) && <option value={item.packId}>{item.title || item.packId}</option>}
                          {products.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                        </select>
                      </div>
                      <div className="col-span-3 sm:col-span-2">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/60 mb-1">Qty</label>
                        <input
                          required
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateOnlineOrderItem(idx, { quantity: e.target.value })}
                          className="w-full px-3 py-2 bg-white border border-[#E6D5C3]/50 rounded-xl text-xs focus:outline-none focus:border-[#3A2E26] font-sans"
                        />
                      </div>
                      <div className="col-span-4 sm:col-span-2">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/60 mb-1">Price (₹)</label>
                        <input
                          required
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.packPrice}
                          onChange={(e) => updateOnlineOrderItem(idx, { packPrice: e.target.value })}
                          className="w-full px-3 py-2 bg-white border border-[#E6D5C3]/50 rounded-xl text-xs focus:outline-none focus:border-[#3A2E26] font-sans"
                        />
                      </div>
                      <div className="col-span-3 sm:col-span-2 text-right text-xs font-bold text-[#3A2E26] pb-2">
                        {formatCurrency(parseFloat(item.totalPrice) || 0)}
                      </div>
                      <div className="col-span-2 sm:col-span-1 flex justify-end pb-1">
                        <button
                          type="button"
                          onClick={() => setOnlineOrderForm(prev => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }))}
                          disabled={onlineOrderForm.items.length <= 1}
                          title="Remove Item"
                          className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors cursor-pointer border-none disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Payment Method *</label>
                <input
                  required
                  type="text"
                  list="online-order-payment-methods"
                  value={onlineOrderForm.paymentMethod}
                  onChange={(e) => setOnlineOrderForm({ ...onlineOrderForm, paymentMethod: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                />
                <datalist id="online-order-payment-methods">
                  <option value="Cash on Delivery" />
                  <option value="cod" />
                  <option value="RAZORPAY" />
                  <option value="CASHFREE" />
                </datalist>
              </div>

              <div className="bg-[#3A2E26]/5 rounded-2xl p-4 text-xs space-y-1 text-[#3A2E26]">
                <div className="flex justify-between"><span>Subtotal</span><span className="font-bold">{formatCurrency(onlineOrderSubtotal)}</span></div>
                {parseFloat(onlineOrderForm.discountAmount) > 0 && (
                  <div className="flex justify-between"><span>Discount</span><span className="font-bold">- {formatCurrency(parseFloat(onlineOrderForm.discountAmount))}</span></div>
                )}
                {parseFloat(onlineOrderForm.shippingFee) > 0 && (
                  <div className="flex justify-between"><span>Shipping</span><span className="font-bold">{formatCurrency(parseFloat(onlineOrderForm.shippingFee))}</span></div>
                )}
                <div className="flex justify-between text-sm pt-1 border-t border-[#3A2E26]/10"><span className="font-bold">Grand Total</span><span className="font-bold">{formatCurrency(onlineOrderGrandTotal)}</span></div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOnlineOrderForm(null)}
                  className="px-5 py-2.5 bg-[#3A2E26]/5 hover:bg-[#3A2E26]/10 text-[#3A2E26] font-bold text-sm rounded-2xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 bg-[#7A8B6F] hover:bg-[#68785c] text-white font-bold text-sm rounded-2xl shadow-sm transition-colors cursor-pointer flex items-center justify-center min-w-[5rem]"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isOfflineSaleModalOpen && (
        <div className="fixed inset-0 bg-[#3A2E26]/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" onMouseDown={(e) => { if (e.target === e.currentTarget) setIsOfflineSaleModalOpen(false); }}>
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-[#E6D5C3]/40 shadow-2xl relative animate-scaleUp max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-2 text-[#3A2E26]">{editingOfflineOrderId ? `Edit Offline Sale (${editingOfflineOrderId})` : 'Log Offline Sale'}</h3>
            <p className="text-xs text-[#3A2E26]/60 mb-6">Enter details of the offline transaction. This will update the revenue and sales metrics but will NOT deduct from online inventory stock.</p>

            <form onSubmit={handleSaveOfflineSale} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Customer Name *</label>
                  <input
                    required
                    type="text"
                    value={offlineSaleForm.customerName}
                    onChange={(e) => setOfflineSaleForm({ ...offlineSaleForm, customerName: e.target.value })}
                    placeholder="Customer Name"
                    className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Customer Phone *</label>
                  <input
                    required
                    type="text"
                    value={offlineSaleForm.customerPhone}
                    onChange={(e) => setOfflineSaleForm({ ...offlineSaleForm, customerPhone: e.target.value })}
                    placeholder="Phone number"
                    className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Customer Email (Optional)</label>
                <input
                  type="email"
                  value={offlineSaleForm.customerEmail}
                  onChange={(e) => setOfflineSaleForm({ ...offlineSaleForm, customerEmail: e.target.value })}
                  placeholder="email@example.com"
                  className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Number of Soaps *</label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={offlineSaleForm.quantity}
                    onChange={(e) => {
                      const qty = parseInt(e.target.value) || 1;
                      const price = offlineSaleForm.pricePerSoap || 299;
                      setOfflineSaleForm({
                        ...offlineSaleForm,
                        quantity: qty,
                        totalPrice: price * qty
                      });
                    }}
                    className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Price Per Soap (₹) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={offlineSaleForm.pricePerSoap || ''}
                    onChange={(e) => {
                      const price = parseFloat(e.target.value) || 0;
                      setOfflineSaleForm({
                        ...offlineSaleForm,
                        pricePerSoap: price,
                        totalPrice: price * offlineSaleForm.quantity
                      });
                    }}
                    className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Total Price (₹) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={offlineSaleForm.totalPrice}
                    onChange={(e) => setOfflineSaleForm({ ...offlineSaleForm, totalPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Payment Method</label>
                  <select
                    value={offlineSaleForm.paymentMethod}
                    onChange={(e) => setOfflineSaleForm({ ...offlineSaleForm, paymentMethod: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans appearance-none"
                  >
                    <option value="Cash">Cash (Cash on Delivery / COD)</option>
                    <option value="UPI">UPI / QR Code (Prepaid)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Sale Date & Time</label>
                  <input
                    type="datetime-local"
                    value={offlineSaleForm.created_at}
                    onChange={(e) => setOfflineSaleForm({ ...offlineSaleForm, created_at: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                  />
                </div>
              </div>

              <div className="border-t border-[#E6D5C3]/30 pt-4 mt-2">
                <h4 className="text-sm font-bold text-[#3A2E26] mb-3">Shipping Details (Optional)</h4>
                <p className="text-[10px] text-[#3A2E26]/60 mb-4 leading-tight">Fill these out if you want to use Delhivery to ship this offline order.</p>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Address</label>
                    <input
                      type="text"
                      value={offlineSaleForm.address}
                      onChange={(e) => setOfflineSaleForm({ ...offlineSaleForm, address: e.target.value })}
                      placeholder="Street Address, Appt, etc."
                      className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">City</label>
                      <input
                        type="text"
                        value={offlineSaleForm.city}
                        onChange={(e) => setOfflineSaleForm({ ...offlineSaleForm, city: e.target.value })}
                        placeholder="City"
                        className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">State</label>
                      <input
                        type="text"
                        value={offlineSaleForm.state}
                        onChange={(e) => setOfflineSaleForm({ ...offlineSaleForm, state: e.target.value })}
                        placeholder="State"
                        className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Pincode</label>
                      <input
                        type="text"
                        value={offlineSaleForm.pincode}
                        onChange={(e) => setOfflineSaleForm({ ...offlineSaleForm, pincode: e.target.value })}
                        placeholder="123456"
                        className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5 font-sans">Notes / Details</label>
                <AutoResizeTextarea
                  rows="2"
                  value={offlineSaleForm.notes}
                  onChange={(e) => setOfflineSaleForm({ ...offlineSaleForm, notes: e.target.value })}
                  placeholder="E.g. Sold at local market event"
                  className="w-full px-4 py-2.5 bg-[#FDFBF7] border border-[#E6D5C3]/50 rounded-2xl text-sm focus:outline-none focus:border-[#3A2E26] font-sans"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsOfflineSaleModalOpen(false)}
                  className="px-5 py-2.5 border border-[#E6D5C3] hover:bg-gray-50 text-[#3A2E26] font-bold text-sm rounded-2xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 bg-[#7A8B6F] hover:bg-[#68785c] text-white font-bold text-sm rounded-2xl shadow-sm transition-colors cursor-pointer flex items-center justify-center min-w-[5rem]"
                >
                  {saving ? (editingOfflineOrderId ? 'Saving...' : 'Logging...') : (editingOfflineOrderId ? 'Save Changes' : 'Log Sale')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delhivery Order Booking Modal */}
      {selectedOrderForShipping && (
        <div className="fixed inset-0 bg-[#3A2E26]/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelectedOrderForShipping(null); }}>
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-[#E6D5C3]/40 shadow-2xl relative animate-scaleUp">
            <h3 className="text-xl font-bold mb-1 text-[#3A2E26]">Ship with Delhivery Express</h3>
            <p className="text-xs text-[#3A2E26]/60 mb-6">Create shipment consignment for order {selectedOrderForShipping.orderId}.</p>

            <div className="p-4 bg-[#FDFBF7] border border-[#E6D5C3]/30 rounded-2xl mb-4 text-xs space-y-2">
              <div className="font-bold text-[#8C7A5B] uppercase tracking-wider text-[10px]">Customer & Destination</div>
              <div>Name: <span className="font-bold text-[#3A2E26]">{selectedOrderForShipping.shippingAddress?.fullName}</span></div>
              <div>Phone: <span className="font-semibold text-gray-700">{selectedOrderForShipping.shippingAddress?.phone}</span></div>
              <div>Address: <span className="text-gray-600">{selectedOrderForShipping.shippingAddress?.address}, {selectedOrderForShipping.shippingAddress?.city} - {selectedOrderForShipping.shippingAddress?.pincode} ({selectedOrderForShipping.shippingAddress?.state})</span></div>
              <div>Order Total: <span className="font-bold text-[#7A8B6F]">{formatCurrency(selectedOrderForShipping.grandTotal)}</span> ({selectedOrderForShipping.paymentMethod?.toUpperCase()})</div>
              
              <div className="pt-2 border-t border-[#E6D5C3]/40 mt-2">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#8C7A5B] mb-1.5">Shipping Payment Mode</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShippingPaymentMode('COD')}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-1.5 cursor-pointer ${
                      shippingPaymentMode === 'COD'
                        ? 'bg-[#7A8B6F] text-white border-[#7A8B6F] shadow-xs'
                        : 'bg-white text-[#3A2E26] border-[#E6D5C3]/60 hover:bg-[#FDFBF7]'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${shippingPaymentMode === 'COD' ? 'bg-white' : 'bg-gray-300'}`}></span>
                    Cash on Delivery (COD)
                  </button>
                  <button
                    type="button"
                    onClick={() => setShippingPaymentMode('Prepaid')}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-1.5 cursor-pointer ${
                      shippingPaymentMode === 'Prepaid'
                        ? 'bg-[#7A8B6F] text-white border-[#7A8B6F] shadow-xs'
                        : 'bg-white text-[#3A2E26] border-[#E6D5C3]/60 hover:bg-[#FDFBF7]'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${shippingPaymentMode === 'Prepaid' ? 'bg-white' : 'bg-gray-300'}`}></span>
                    Prepaid
                  </button>
                </div>
                <div className="mt-2 text-[11px]">
                  {shippingPaymentMode === 'COD' ? (
                    <div className="text-amber-800 bg-amber-50 border border-amber-200/80 rounded-lg p-2 font-medium">
                      Delhivery will collect <strong>{formatCurrency(selectedOrderForShipping.grandTotal)}</strong> cash from customer upon delivery.
                    </div>
                  ) : (
                    <div className="text-gray-600 bg-gray-50 border border-gray-200 rounded-lg p-2">
                      Prepaid shipment. Delhivery will collect <strong>₹0</strong> upon delivery.
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => handleCheckServiceability(selectedOrderForShipping.orderId)}
                  disabled={checkingServiceability}
                  className="px-4 py-2 bg-[#7A8B6F] hover:bg-[#68785c] text-white text-xs font-bold rounded-xl transition-all cursor-pointer border-none"
                >
                  {checkingServiceability ? 'Checking Pincode...' : 'Verify Pincode Serviceability'}
                </button>
              </div>

              {serviceabilityResult && (
                <div className={`p-3 rounded-xl border text-xs font-semibold ${serviceabilityResult.serviceable ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                  <div>Serviceability Status: {serviceabilityResult.serviceable ? 'Serviceable' : 'Pincode not serviceable'}</div>
                  {serviceabilityResult.serviceable && (
                    <div className="font-normal mt-1 text-[11px]">
                      COD: {serviceabilityResult.cod_available ? 'Available' : 'Prepaid Only'} | Est. Transit: {serviceabilityResult.estimated_days} Days | Charge Estimate: ₹{serviceabilityResult.cost_estimate || '45'}
                    </div>
                  )}
                </div>
              )}

              <div className="border-t border-[#3A2E26]/5 pt-4">
                <h4 className="text-xs font-bold uppercase text-[#3A2E26] mb-3">Package Weight & Dimensions</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1">Package Weight (grams)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={shippingWeight}
                      onChange={(e) => setShippingWeight(Math.max(1, parseInt(e.target.value) || 0))}
                      className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#E6D5C3]/40 rounded-xl text-xs font-semibold text-[#3A2E26]"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[8px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1">L (cm)</label>
                      <input
                        type="number"
                        required
                        value={shippingLength}
                        onChange={(e) => setShippingLength(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-full px-2 py-2 bg-[#FDFBF7] border border-[#E6D5C3]/40 rounded-xl text-xs font-semibold text-[#3A2E26]"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1">W (cm)</label>
                      <input
                        type="number"
                        required
                        value={shippingWidth}
                        onChange={(e) => setShippingWidth(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-full px-2 py-2 bg-[#FDFBF7] border border-[#E6D5C3]/40 rounded-xl text-xs font-semibold text-[#3A2E26]"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1">H (cm)</label>
                      <input
                        type="number"
                        required
                        value={shippingHeight}
                        onChange={(e) => setShippingHeight(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-full px-2 py-2 bg-[#FDFBF7] border border-[#E6D5C3]/40 rounded-xl text-xs font-semibold text-[#3A2E26]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#3A2E26]/5">
                <button
                  type="button"
                  onClick={() => setSelectedOrderForShipping(null)}
                  className="px-5 py-2.5 border border-[#E6D5C3] hover:bg-gray-50 text-[#3A2E26] font-bold text-sm rounded-2xl transition-colors cursor-pointer bg-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleBookShipment(selectedOrderForShipping.orderId)}
                  disabled={saving}
                  className="px-5 py-2.5 bg-[#3A2E26] hover:bg-[#2A201A] text-white font-bold text-sm rounded-2xl shadow-sm transition-colors cursor-pointer flex items-center justify-center min-w-[5rem] border-none"
                >
                  {saving ? 'Creating Consignment...' : 'Book Shipment'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Preview Overlay */}
      {previewFullscreen && (
        <>
          <div className="fixed inset-0 bg-[#3A2E26]/50 backdrop-blur-xs z-[9999] transition-all duration-300 animate-fadeIn" onClick={() => setPreviewFullscreen(false)} />
          <div className="fixed inset-4 md:inset-8 z-[10000] bg-[#FDFBF7] p-6 rounded-3xl border border-[#3A2E26]/10 shadow-2xl flex flex-col animate-scaleUp">
            <div className="flex justify-between items-center border-b border-[#3A2E26]/10 pb-3 mb-4">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#3A2E26]/50">Live Storefront Preview</span>
              
              <div className="flex items-center gap-3">
                {/* Device Viewport Toggle Buttons */}
                <div className="flex bg-[#3A2E26]/5 p-0.5 rounded-lg border border-[#3A2E26]/5">
                  {[
                    { id: 'pc', label: 'PC / Desktop' },
                    { id: 'tablet', label: 'Tablet' },
                    { id: 'mobile', label: 'Mobile' }
                  ].map((device) => (
                    <button
                      key={device.id}
                      type="button"
                      onClick={() => setPreviewDevice(device.id)}
                      className={`px-2.5 py-1 rounded-md text-[8px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        previewDevice === device.id
                          ? 'bg-[#3A2E26] text-white shadow-sm'
                          : 'text-[#3A2E26]/60 hover:text-[#3A2E26]'
                      }`}
                    >
                      {device.label}
                    </button>
                  ))}
                </div>

                {/* Exit Fullscreen Toggle Button */}
                <button
                  type="button"
                  onClick={() => setPreviewFullscreen(false)}
                  className="p-1.5 text-[#3A2E26]/60 hover:text-[#3A2E26] hover:bg-[#3A2E26]/5 rounded-lg transition-all cursor-pointer border border-[#3A2E26]/10"
                  title="Exit Fullscreen"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Dynamic Mockup Sizing Wrapper */}
            <div 
              className="border border-[#3A2E26]/10 rounded-2xl bg-white shadow-lg overflow-hidden flex flex-col flex-1 transition-all duration-300"
              style={{
                width: previewDevice === 'pc' ? '100%' : previewDevice === 'tablet' ? '420px' : '320px',
                marginLeft: 'auto',
                marginRight: 'auto'
              }}
            >
              {/* Mock Browser Titlebar */}
              <div className="bg-[#3A2E26]/5 border-b border-[#3A2E26]/10 px-4 py-2 flex items-center justify-between">
                <div className="flex gap-1.5 shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-400"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-green-400"></span>
                </div>
                <div className="bg-white px-6 py-0.5 rounded-lg border border-[#3A2E26]/5 text-[9px] text-gray-400 font-medium select-none font-mono tracking-wide truncate max-w-[160px]">
                  {window.location.host || 'localhost:5173'}
                </div>
                <div className="w-10"></div>
              </div>
              
              {/* Real Storefront Live preview in iframe */}
              <div className="flex-1 bg-[#FDFBF7] relative">
                <iframe 
                  key={activePreviewHash}
                  src={`/?preview=true#${activePreviewHash}`} 
                  className="w-full h-full border-none"
                  title="Live Storefront Preview Frame"
                  id="preview-storefront-frame-fullscreen"
                />
              </div>
            </div>
          </div>
        </>
      )}
      <ConfirmModal
        isOpen={confirmConfig !== null}
        title={confirmConfig?.title}
        message={confirmConfig?.message}
        type={confirmConfig?.type}
        confirmText={confirmConfig?.confirmText}
        cancelText={confirmConfig?.cancelText}
        onConfirm={confirmConfig?.onConfirm}
        onCancel={() => setConfirmConfig(null)}
      />
      {/* Add New Feed Post Modal */}
      {isInstaModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-[#3A2E26]/60 backdrop-blur-sm animate-fadeIn" onMouseDown={(e) => { if (e.target === e.currentTarget) setIsInstaModalOpen(false); }}>
          <div className="bg-[#F6F5F2] w-full max-w-[500px] max-h-[90vh] overflow-y-auto shadow-2xl relative animate-slideUp">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center p-8 pb-4">
              <h3 className="text-[28px] font-serif text-[#3A2E26]">
                {editingInstaIdx !== null ? 'Edit Feed Post' : 'Add New Feed Post'}
              </h3>
              <button onClick={() => setIsInstaModalOpen(false)} className="text-[#3A2E26]/50 hover:text-[#3A2E26] transition-colors p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-8 pt-4 space-y-8">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#9CA3AF] mb-3">Post Image</label>
                
                <div className="bg-white border-2 border-dashed border-[#E5E7EB] p-2 hover:border-[#A38A58]/50 transition-colors">
                  <ImageUploader 
                    value={instaForm.image_url}
                    onChange={(val) => setInstaForm({ ...instaForm, image_url: val })}
                    showNotification={showNotification}
                    isSaving={saving}
                    setIsSaving={setSaving}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#9CA3AF] mb-3">Instagram Link</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#3B82F6] font-bold text-lg select-none">#</div>
                  <input
                    type="text"
                    value={instaForm.post_url}
                    onChange={(e) => setInstaForm({ ...instaForm, post_url: e.target.value })}
                    className="w-full pl-10 pr-4 py-3.5 bg-white border border-[#A38A58]/50 focus:outline-none focus:border-[#A38A58] text-sm text-[#3A2E26]"
                    placeholder="https://instagram.com/p/..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#9CA3AF] mb-3">Display Order</label>
                <input
                  type="number"
                  value={instaForm.display_order}
                  onChange={(e) => setInstaForm({ ...instaForm, display_order: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-3.5 bg-white border border-[#E5E7EB] focus:outline-none focus:border-[#A38A58] text-sm text-[#3A2E26]"
                />
              </div>

              {/* Footer Buttons */}
              <div className="flex items-center justify-end gap-6 pt-4">
                <button
                  type="button"
                  onClick={() => setIsInstaModalOpen(false)}
                  className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#3A2E26] hover:text-black cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const currentPosts = [...(settingsForm.instagram_feed?.posts || [])];
                    if (editingInstaIdx !== null) {
                      currentPosts[editingInstaIdx] = instaForm;
                    } else {
                      currentPosts.push(instaForm);
                    }
                    
                    const updatedSettings = {
                      ...settingsForm,
                      instagram_feed: {
                        ...settingsForm.instagram_feed,
                        posts: currentPosts
                      }
                    };
                    
                    setSettingsForm(updatedSettings);
                    setIsInstaModalOpen(false);
                    
                    // Trigger backend save immediately
                    updateSiteSettings(updatedSettings, token).then(() => {
                      showNotification('Post saved successfully!');
                      localStorage.setItem('hausmade_preview_settings', JSON.stringify(updatedSettings));
                      window.dispatchEvent(new Event('storage'));
                    }).catch(console.error);
                  }}
                  className="px-8 py-3.5 bg-[#8C8C8C] hover:bg-[#707070] text-white text-[10px] font-bold uppercase tracking-[0.15em] transition-colors shadow-sm cursor-pointer"
                >
                  Save Post
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Manual Order Modal */}
      {isManualOrderModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-[#3A2E26]/60 backdrop-blur-sm animate-fadeIn" onMouseDown={(e) => { if (e.target === e.currentTarget) setIsManualOrderModalOpen(false); }}>
          <div className="bg-[#FDFBF7] w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl relative border border-[#3A2E26]/10 animate-slideUp p-6 sm:p-8 font-sans">
            {/* Header */}
            <div className="flex justify-between items-center border-b border-[#3A2E26]/10 pb-4 mb-6">
              <div>
                <h3 className="text-xl font-bold text-[#3A2E26] uppercase tracking-tight flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#C97C5D]" />
                  <span>{editingManualOrderId ? 'Edit Manual Order' : 'Add Manual Order'}</span>
                </h3>
                <p className="text-xs text-[#3A2E26]/60 mt-0.5">{editingManualOrderId ? `Update details for ${formatManualOrderId(editingManualOrderId)}` : 'Add an independent manual order record (No Delhivery integration)'}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsManualOrderModalOpen(false)}
                className="text-[#3A2E26]/50 hover:text-[#3A2E26] p-1.5 rounded-xl hover:bg-[#3A2E26]/5 transition-colors cursor-pointer border-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveManualOrder} className="space-y-5">
              {/* Customer Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Customer Name"
                    value={manualOrderForm.customerName}
                    onChange={(e) => setManualOrderForm({ ...manualOrderForm, customerName: e.target.value })}
                    className="w-full px-4 py-3 bg-[#FDFBF7] border border-[#E6D5C3] rounded-xl text-xs font-semibold text-[#3A2E26] focus:outline-none focus:border-[#3A2E26] shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">
                    Customer Phone *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Phone number"
                    value={manualOrderForm.customerPhone}
                    onChange={(e) => setManualOrderForm({ ...manualOrderForm, customerPhone: e.target.value })}
                    className="w-full px-4 py-3 bg-[#FDFBF7] border border-[#E6D5C3] rounded-xl text-xs font-semibold text-[#3A2E26] focus:outline-none focus:border-[#3A2E26] shadow-2xs"
                  />
                </div>
              </div>

              {/* Customer Email */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">
                  Customer Email (Optional)
                </label>
                <input
                  type="email"
                  placeholder="email@example.com"
                  value={manualOrderForm.customerEmail}
                  onChange={(e) => setManualOrderForm({ ...manualOrderForm, customerEmail: e.target.value })}
                  className="w-full px-4 py-3 bg-[#FDFBF7] border border-[#E6D5C3] rounded-xl text-xs font-semibold text-[#3A2E26] focus:outline-none focus:border-[#3A2E26] shadow-2xs"
                />
              </div>

              {/* Number of Soaps, Price Per Soap, Total Price */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">
                    Number of Soaps *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={manualOrderForm.numberOfSoaps}
                    onChange={(e) => {
                      const qty = parseInt(e.target.value) || 1;
                      const pps = parseFloat(manualOrderForm.pricePerSoap) || 0;
                      setManualOrderForm({
                        ...manualOrderForm,
                        numberOfSoaps: qty,
                        totalPrice: qty * pps
                      });
                    }}
                    className="w-full px-4 py-3 bg-[#FDFBF7] border border-[#E6D5C3] rounded-xl text-xs font-semibold text-[#3A2E26] focus:outline-none focus:border-[#3A2E26] shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">
                    Price Per Soap (₹) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={manualOrderForm.pricePerSoap}
                    onChange={(e) => {
                      const pps = parseFloat(e.target.value) || 0;
                      const qty = parseInt(manualOrderForm.numberOfSoaps) || 1;
                      setManualOrderForm({
                        ...manualOrderForm,
                        pricePerSoap: pps,
                        totalPrice: qty * pps
                      });
                    }}
                    className="w-full px-4 py-3 bg-[#FDFBF7] border border-[#E6D5C3] rounded-xl text-xs font-semibold text-[#3A2E26] focus:outline-none focus:border-[#3A2E26] shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">
                    Total Price (₹) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={manualOrderForm.totalPrice}
                    onChange={(e) => setManualOrderForm({ ...manualOrderForm, totalPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-3 bg-[#FDFBF7] border border-[#E6D5C3] rounded-xl text-xs font-bold text-[#3A2E26] focus:outline-none focus:border-[#3A2E26] shadow-2xs"
                  />
                </div>
              </div>

              {/* Payment Method & Sale Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">
                    Payment Method
                  </label>
                  <select
                    value={manualOrderForm.paymentMethod}
                    onChange={(e) => setManualOrderForm({ ...manualOrderForm, paymentMethod: e.target.value })}
                    className="w-full px-4 py-3 bg-[#FDFBF7] border border-[#E6D5C3] rounded-xl text-xs font-semibold text-[#3A2E26] focus:outline-none focus:border-[#3A2E26] shadow-2xs cursor-pointer"
                  >
                    <option value="COD">COD</option>
                    <option value="UPI">UPI</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">
                    Sale Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    value={manualOrderForm.saleDateTime}
                    onChange={(e) => setManualOrderForm({ ...manualOrderForm, saleDateTime: e.target.value })}
                    className="w-full px-4 py-3 bg-[#FDFBF7] border border-[#E6D5C3] rounded-xl text-xs font-semibold text-[#3A2E26] focus:outline-none focus:border-[#3A2E26] shadow-2xs"
                  />
                </div>
              </div>

              {/* Status Selection (Pending vs Delivered ONLY) */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">
                  Order Status *
                </label>
                <div className="flex items-center gap-4">
                  <label className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border cursor-pointer font-bold text-xs transition-all ${
                    manualOrderForm.status === 'Pending'
                      ? 'bg-amber-50 border-amber-400 text-amber-800 shadow-xs'
                      : 'bg-white border-[#E6D5C3] text-[#3A2E26]/70 hover:bg-[#FDFBF7]'
                  }`}>
                    <input
                      type="radio"
                      name="manualOrderStatus"
                      value="Pending"
                      checked={manualOrderForm.status === 'Pending'}
                      onChange={() => setManualOrderForm({ ...manualOrderForm, status: 'Pending' })}
                      className="hidden"
                    />
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span>Pending</span>
                  </label>

                  <label className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border cursor-pointer font-bold text-xs transition-all ${
                    manualOrderForm.status === 'Delivered'
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800 shadow-xs'
                      : 'bg-white border-[#E6D5C3] text-[#3A2E26]/70 hover:bg-[#FDFBF7]'
                  }`}>
                    <input
                      type="radio"
                      name="manualOrderStatus"
                      value="Delivered"
                      checked={manualOrderForm.status === 'Delivered'}
                      onChange={() => setManualOrderForm({ ...manualOrderForm, status: 'Delivered' })}
                      className="hidden"
                    />
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span>Delivered</span>
                  </label>
                </div>
              </div>

              {/* Shipping Details (Optional) Section */}
              <div className="pt-2 border-t border-[#3A2E26]/10">
                <h4 className="text-sm font-bold text-[#3A2E26] font-sans">Shipping Details (Optional)</h4>
                <p className="text-[11px] text-[#3A2E26]/50 mb-3">Fill these out if you want to record delivery details for this manual order.</p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">
                      Address
                    </label>
                    <input
                      type="text"
                      placeholder="Street Address, Appt, etc."
                      value={manualOrderForm.address}
                      onChange={(e) => setManualOrderForm({ ...manualOrderForm, address: e.target.value })}
                      className="w-full px-4 py-3 bg-[#FDFBF7] border border-[#E6D5C3] rounded-xl text-xs font-semibold text-[#3A2E26] focus:outline-none focus:border-[#3A2E26] shadow-2xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">
                        City
                      </label>
                      <input
                        type="text"
                        placeholder="City"
                        value={manualOrderForm.city}
                        onChange={(e) => setManualOrderForm({ ...manualOrderForm, city: e.target.value })}
                        className="w-full px-4 py-3 bg-[#FDFBF7] border border-[#E6D5C3] rounded-xl text-xs font-semibold text-[#3A2E26] focus:outline-none focus:border-[#3A2E26] shadow-2xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">
                        State
                      </label>
                      <input
                        type="text"
                        placeholder="State"
                        value={manualOrderForm.state}
                        onChange={(e) => setManualOrderForm({ ...manualOrderForm, state: e.target.value })}
                        className="w-full px-4 py-3 bg-[#FDFBF7] border border-[#E6D5C3] rounded-xl text-xs font-semibold text-[#3A2E26] focus:outline-none focus:border-[#3A2E26] shadow-2xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">
                        Pincode
                      </label>
                      <input
                        type="text"
                        placeholder="123456"
                        value={manualOrderForm.pincode}
                        onChange={(e) => setManualOrderForm({ ...manualOrderForm, pincode: e.target.value })}
                        className="w-full px-4 py-3 bg-[#FDFBF7] border border-[#E6D5C3] rounded-xl text-xs font-semibold text-[#3A2E26] focus:outline-none focus:border-[#3A2E26] shadow-2xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Notes / Details */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3A2E26]/70 mb-1.5">
                  Notes / Details
                </label>
                <textarea
                  rows={2}
                  placeholder="E.g. Sold at local market event"
                  value={manualOrderForm.notes}
                  onChange={(e) => setManualOrderForm({ ...manualOrderForm, notes: e.target.value })}
                  className="w-full px-4 py-3 bg-[#FDFBF7] border border-[#E6D5C3] rounded-xl text-xs font-semibold text-[#3A2E26] focus:outline-none focus:border-[#3A2E26] shadow-2xs resize-none"
                />
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#3A2E26]/10">
                <button
                  type="button"
                  onClick={() => setIsManualOrderModalOpen(false)}
                  className="px-6 py-2.5 bg-white hover:bg-gray-100 border border-[#3A2E26]/20 text-[#3A2E26] font-bold text-xs rounded-xl uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-[#C97C5D] hover:bg-[#B36B4C] text-white font-bold text-xs rounded-xl shadow-md uppercase tracking-wider transition-all cursor-pointer border-none flex items-center gap-2"
                >
                  {saving ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>{editingManualOrderId ? 'Save Changes' : 'Add Manual Order'}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Manual Order Details Modal */}
      {viewingManualOrder && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-[#3A2E26]/60 backdrop-blur-sm animate-fadeIn" onMouseDown={(e) => { if (e.target === e.currentTarget) setViewingManualOrder(null); }}>
          <div className="bg-[#FDFBF7] w-full max-w-lg rounded-3xl shadow-2xl relative border border-[#3A2E26]/10 animate-slideUp p-6 font-sans">
            <div className="flex justify-between items-center border-b border-[#3A2E26]/10 pb-4 mb-4">
              <div>
                <h3 className="text-lg font-bold text-[#3A2E26] uppercase tracking-tight flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#C97C5D]" />
                  <span>Manual Order Details</span>
                </h3>
                <p className="text-xs text-[#3A2E26]/60 font-mono mt-0.5">{formatManualOrderId(viewingManualOrder.orderId || viewingManualOrder._id)}</p>
              </div>
              <button
                onClick={() => setViewingManualOrder(null)}
                className="text-[#3A2E26]/50 hover:text-[#3A2E26] p-1.5 rounded-xl hover:bg-[#3A2E26]/5 transition-colors cursor-pointer border-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-[#3A2E26]">
              {/* Customer Info */}
              <div className="bg-white p-4 rounded-2xl border border-[#3A2E26]/10">
                <div className="text-[10px] font-bold uppercase text-[#3A2E26]/50 mb-1">Customer Info</div>
                <div className="font-bold text-sm text-[#3A2E26]">{viewingManualOrder.customerName}</div>
                <div className="text-xs text-[#3A2E26]/70 mt-1 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#C97C5D]" />
                  <span>{viewingManualOrder.customerPhone}</span>
                </div>
                {viewingManualOrder.customerEmail && (
                  <div className="text-xs text-[#3A2E26]/60 mt-1">{viewingManualOrder.customerEmail}</div>
                )}
              </div>

              {/* Order Breakdown */}
              <div className="bg-white p-4 rounded-2xl border border-[#3A2E26]/10">
                <div className="text-[10px] font-bold uppercase text-[#3A2E26]/50 mb-2">Order Items</div>
                <div className="flex justify-between items-center py-1">
                  <span>Quantity (Soaps)</span>
                  <span className="font-bold">{viewingManualOrder.numberOfSoaps || 1} Bar(s)</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span>Price Per Soap</span>
                  <span className="font-bold">₹{viewingManualOrder.pricePerSoap || 299}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-t border-[#3A2E26]/10 mt-1 pt-2">
                  <span className="font-bold text-sm">Total Price</span>
                  <span className="font-bold text-base text-[#3A2E26]">₹{viewingManualOrder.totalPrice}</span>
                </div>
              </div>

              {/* Payment & Status */}
              <div className="bg-white p-4 rounded-2xl border border-[#3A2E26]/10 grid grid-cols-2 gap-4">
                <div>
                  <div className="text-[10px] font-bold uppercase text-[#3A2E26]/50 mb-1">Payment Method</div>
                  <div className="font-extrabold text-xs text-[#3A2E26]">{formatPaymentMethodShort(viewingManualOrder.paymentMethod)}</div>
                </div>

                <div>
                  <div className="text-[10px] font-bold uppercase text-[#3A2E26]/50 mb-1 font-sans">Status</div>
                  <div className="flex items-center gap-1.5 font-sans">
                    <button
                      type="button"
                      onClick={() => {
                        handleUpdateManualOrderStatus(viewingManualOrder.orderId || viewingManualOrder._id, 'Pending');
                        setViewingManualOrder(prev => ({ ...prev, status: 'Pending' }));
                      }}
                      className={`flex-1 py-1.5 px-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                        (viewingManualOrder.status || 'Pending') === 'Pending'
                          ? 'bg-amber-100/90 text-amber-900 border-amber-400 font-black shadow-2xs'
                          : 'bg-white text-[#3A2E26]/60 border-[#3A2E26]/15 hover:bg-[#FDFBF7]'
                      }`}
                    >
                      Pending
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleUpdateManualOrderStatus(viewingManualOrder.orderId || viewingManualOrder._id, 'Delivered');
                        setViewingManualOrder(prev => ({ ...prev, status: 'Delivered' }));
                      }}
                      className={`flex-1 py-1.5 px-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                        viewingManualOrder.status === 'Delivered'
                          ? 'bg-emerald-100/90 text-emerald-900 border-emerald-400 font-black shadow-2xs'
                          : 'bg-white text-[#3A2E26]/60 border-[#3A2E26]/15 hover:bg-[#FDFBF7]'
                      }`}
                    >
                      Delivered
                    </button>
                  </div>
                </div>
              </div>

              {/* Shipping details if available */}
              {(viewingManualOrder.address || viewingManualOrder.city || viewingManualOrder.pincode) && (
                <div className="bg-white p-4 rounded-2xl border border-[#3A2E26]/10">
                  <div className="text-[10px] font-bold uppercase text-[#3A2E26]/50 mb-1">Shipping Address</div>
                  <div className="font-semibold text-xs text-[#3A2E26]">{viewingManualOrder.address}</div>
                  <div className="text-xs text-[#3A2E26]/70">
                    {[viewingManualOrder.city, viewingManualOrder.state, viewingManualOrder.pincode].filter(Boolean).join(', ')}
                  </div>
                </div>
              )}

              {/* Notes */}
              {viewingManualOrder.notes && (
                <div className="bg-white p-4 rounded-2xl border border-[#3A2E26]/10">
                  <div className="text-[10px] font-bold uppercase text-[#3A2E26]/50 mb-1">Notes / Details</div>
                  <div className="text-xs italic text-[#3A2E26]/80">{viewingManualOrder.notes}</div>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              {viewingManualOrder.status !== 'Delivered' && (
                <button
                  onClick={() => handleEditManualOrder(viewingManualOrder)}
                  className="px-6 py-2 bg-[#C97C5D] text-white font-bold text-xs rounded-xl uppercase tracking-wider hover:bg-[#B36B4C] transition-colors border-none cursor-pointer flex items-center gap-1.5"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
              )}
              <button
                onClick={() => setViewingManualOrder(null)}
                className="px-6 py-2 bg-[#3A2E26] text-white font-bold text-xs rounded-xl uppercase tracking-wider hover:bg-[#2A201A] transition-colors border-none cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

            </div>
    );
  }

export default React.memo(AdminPanel);
