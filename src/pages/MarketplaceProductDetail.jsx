import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, Camera, Check, ChevronDown, ChevronRight,
  Info, Minus, Plus, Share2, ShieldCheck, Truck, Upload, Weight,
} from "lucide-react";
import { getProduct, getRecommendedProducts } from "../data/marketplaceProducts";
import { addPickupItem, requestOpenPickupBasket } from "../utils/pickupBasket";
import processingPhoto from "../assets/appropriate_processing.png";

const galleryScales = [1, 1.12, 1.24, 1.08];
const vehicleModels = {
  "Two Wheelers": ["Honda Activa", "Honda Shine", "Bajaj Pulsar", "TVS Jupiter", "Other model"],
  Cars: ["Maruti Suzuki Swift", "Hyundai i10", "Honda City", "Tata Tiago", "Other model"],
  "Three Wheelers": ["Bajaj RE", "Piaggio Ape", "Mahindra Treo", "Other model"],
  "Commercial Vehicles": ["Tata Ace", "Mahindra Bolero Pickup", "Maruti Eeco", "Other model"],
  "Agricultural Vehicles": ["Mahindra 575 DI", "Swaraj 744", "John Deere", "Other model"],
};

const money = (value) => `₹${Math.round(value).toLocaleString("en-IN")}`;

function ImageGallery({ product }) {
  const [activeView, setActiveView] = useState(0);
  return <div className="product-detail-gallery">
    <div className="product-detail-main-image">
      <img
        key={`${product.id}-${activeView}`}
        src={product.image}
        alt={product.alt}
        style={{ transform: `scale(${galleryScales[activeView]})` }}
        className="product-detail-gallery-image"
      />
      <span className="product-detail-image-label">{product.name}</span>
    </div>
    <div className="product-detail-thumbnails" aria-label="Product photo views">
      {galleryScales.map((scale, index) => <button
        key={index}
        type="button"
        aria-label={`View ${index + 1} of ${product.name}`}
        aria-pressed={activeView === index}
        onClick={() => setActiveView(index)}
        className={`product-detail-thumbnail ${activeView === index ? "is-active" : ""}`}
      >
        <img src={product.image} alt="" style={{ transform: `scale(${scale})` }} />
      </button>)}
    </div>
  </div>;
}

function PickupDetails({ product }) {
  const isVehicle = product.routeCategory === "vehicles";
  return <section className="product-guidelines" aria-labelledby="pickup-guidelines-title">
    <h2 id="pickup-guidelines-title">Pickup Details &amp; Guidelines</h2>
    <div className="product-guideline-grid">
      <article>
        <h3>Accepted items</h3>
        <p>{isVehicle ? "All makes and models are accepted, including end-of-life, damaged and non-running vehicles." : `${product.description} Our pickup partner confirms the grade and accepted quantity at your doorstep.`}</p>
      </article>
      <article>
        <h3>Pickup preparation</h3>
        <p>{isVehicle ? "Keep the vehicle accessible and have the registration certificate ready if available." : "Keep your items in one accessible place. You can add a photo above to help the pickup team prepare."}</p>
      </article>
      <article>
        <h3>Transparent weighing</h3>
        <p>Each item is checked in front of you. Final weight and value are confirmed before you approve collection.</p>
      </article>
    </div>
  </section>;
}

function CollectionSection() {
  return <section className="product-collection" aria-labelledby="collection-heading">
    <div className="product-collection-inner">
      <div>
        <span className="product-section-eyebrow">CLEAR, RESPONSIBLE PICKUP</span>
        <h2 id="collection-heading">What happens after collection</h2>
        <p className="product-collection-intro">Every pickup is handled by a verified team and sorted carefully so reusable materials can find their next use.</p>
        <ol className="product-collection-steps">
          <li><span>1</span><div><h3>Inspection &amp; sorting</h3><p>Materials are checked and separated by type and condition at the collection point.</p></div></li>
          <li><span>2</span><div><h3>Responsible recovery</h3><p>Reusable items are directed to repair and reuse; materials are sent to suitable recovery partners.</p></div></li>
          <li><span>3</span><div><h3>Materials back in use</h3><p>Recovered materials re-enter the supply chain with less waste going to landfill.</p></div></li>
        </ol>
      </div>
      <img src={processingPhoto} alt="Scrapiz team sorting recovered material at a responsible processing facility" loading="lazy" />
    </div>
  </section>;
}

function RecommendedProducts({ products }) {
  if (!products.length) return null;
  return <section className="product-recommendations" aria-labelledby="recommended-heading">
    <div className="product-recommendations-heading">
      <div><span className="product-section-eyebrow">KEEP EXPLORING</span><h2 id="recommended-heading">Other popular pickup items</h2></div>
      <Link to="/marketplace" className="product-see-all">Browse marketplace <ArrowRight className="h-4 w-4" /></Link>
    </div>
    <div className="product-recommendation-grid">
      {products.map((item) => <Link key={`${item.routeCategory}-${item.id}`} to={`/marketplace/${item.routeCategory}/${item.slug}`} className="product-recommendation-card">
        <div><img src={item.image} alt={item.alt} loading="lazy" /></div>
        <h3>{item.name}</h3><p>{item.price}</p>
      </Link>)}
    </div>
  </section>;
}

export default function MarketplaceProductDetail() {
  const { category, productSlug } = useParams();
  const navigate = useNavigate();
  const product = getProduct(category, productSlug);
  const [quantity, setQuantity] = useState(() => category === "household" ? 15 : 1);
  const [activeOptionIndex, setActiveOptionIndex] = useState(0);
  const [vehicleModel, setVehicleModel] = useState("");
  const [vehicleAge, setVehicleAge] = useState("");
  const [rcAvailable, setRcAvailable] = useState(true);
  const [photo, setPhoto] = useState(null);
  const activeOption = product?.options?.[activeOptionIndex] ?? null;
  const rate = activeOption?.priceDisplay ?? product?.price ?? "Get Quote";
  const minPrice = activeOption?.minPrice ?? product?.minPrice ?? 0;
  const maxPrice = activeOption?.maxPrice ?? product?.maxPrice ?? 0;
  const isVehicle = category === "vehicles";
  const isQuote = !minPrice && !maxPrice;
  const recommendations = useMemo(() => product ? getRecommendedProducts(product, 4) : [], [product]);
  const modelOptions = vehicleModels[product?.category] ?? ["Other model"];

  useEffect(() => {
    setQuantity(category === "household" ? 15 : 1);
    setActiveOptionIndex(0);
  }, [category, productSlug]);

  useEffect(() => () => { if (photo?.url) URL.revokeObjectURL(photo.url); }, [photo]);

  if (!product) return <main className="product-detail-page product-detail-empty"><h1>Item not found</h1><p>Choose an item from a marketplace category to view its pickup details.</p><Link to="/marketplace">Back to Marketplace</Link></main>;

  const estimatedMin = quantity * minPrice;
  const estimatedMax = quantity * maxPrice;
  const estimatedText = isQuote ? "Confirmed after inspection" : `${money(estimatedMin)} – ${money(estimatedMax)}`;
  const categoryPath = `/marketplace/${product.routeCategory}`;

  const handlePhoto = (event) => {
    const file = event.target.files?.[0];
    if (file) setPhoto({ file, url: URL.createObjectURL(file) });
  };

  const addItem = () => {
    addPickupItem(product, quantity, activeOption);
    requestOpenPickupBasket();
  };

  const shareProduct = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: product.name, url });
      else await navigator.clipboard.writeText(url);
    } catch { /* Native share dismissal is a normal user action. */ }
  };

  return <>
    <Helmet>
      <title>{product.name} Pickup Details | Scrapiz Marketplace</title>
      <meta name="description" content={`${product.description} See indicative rates, add your quantity and arrange a Scrapiz doorstep pickup.`} />
      <link rel="canonical" href={`https://www.scrapiz.in${categoryPath}/${product.slug}`} />
    </Helmet>

    <main className="product-detail-page">
      <div className="product-detail-shell">
        <nav className="product-breadcrumb marketplace-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link><ChevronRight />
          <Link to="/marketplace">Marketplace</Link><ChevronRight />
          <Link to={categoryPath}>{product.breadcrumbCategory}</Link><ChevronRight />
          <span aria-current="page">{product.name}</span>
        </nav>

        <div className="product-detail-top">
          <div className="product-detail-left">
            <div className="product-detail-mobile-title">
              <button type="button" onClick={() => navigate(-1)} aria-label="Go back" className="product-detail-back"><ArrowLeft /></button>
              <span>{product.categoryTitle}</span>
              <div className="product-detail-quick-actions"><button type="button" aria-label="Share item" onClick={shareProduct}><Share2 /></button><button type="button" aria-label="Pickup information" onClick={() => document.getElementById("pickup-guidelines-title")?.scrollIntoView({ behavior: "smooth" })}><Info /></button></div>
            </div>
            <div className="product-detail-mobile-name"><h1>{product.name}</h1><p>{product.description}</p></div>
            <ImageGallery product={product} />
          </div>

          <section className="product-detail-info" aria-labelledby="product-title">
            <div className="product-detail-share-row"><span className="product-detail-tag">{product.categoryTitle}</span><div><button type="button" onClick={shareProduct} aria-label="Share item"><Share2 /></button><a href={product.image} download aria-label="Download product image"><Upload /></a></div></div>
            <p className="product-detail-category-line">{product.category} <span>·</span> {product.breadcrumbCategory}</p>
            <h1 id="product-title">{product.name}</h1>
            <p className="product-detail-description">{product.description}</p>

            <div className="product-detail-price-line"><strong>{rate}</strong><span>Indicative rate</span></div>
            <p className="product-rate-note">Final price depends on item condition and on-site inspection.</p>

            {product.options.length > 0 && <label className="product-option-field">Item size
              <span className="product-select-wrap"><select value={activeOptionIndex} onChange={(event) => setActiveOptionIndex(Number(event.target.value))}>{product.options.map((option, index) => <option key={option.label} value={index}>{option.label}</option>)}</select><ChevronDown /></span>
            </label>}

            {isVehicle && <div className="product-vehicle-fields">
              <label>Vehicle model<span className="product-select-wrap"><select value={vehicleModel} onChange={(event) => setVehicleModel(event.target.value)}><option value="">Choose model</option>{modelOptions.map((model) => <option key={model}>{model}</option>)}</select><ChevronDown /></span></label>
              <label>Age (years)<input type="number" min="0" max="100" value={vehicleAge} onChange={(event) => setVehicleAge(event.target.value)} placeholder="Enter age" /></label>
              <label className="product-rc-toggle"><span>RC documentation available</span><input type="checkbox" checked={rcAvailable} onChange={(event) => setRcAvailable(event.target.checked)} /><i aria-hidden="true" /></label>
            </div>}

            <div className="product-quantity">
              <div className="product-quantity-heading"><label htmlFor="product-quantity-range">{product.unit === "kg" ? "Estimated Weight (kg)" : `Quantity (${product.unit === "vehicle" ? "vehicles" : "pieces"})`}</label>
                <div className="product-quantity-stepper"><button type="button" onClick={() => setQuantity((value) => Math.max(product.unit === "kg" ? 1 : 1, value - (product.unit === "kg" ? 1 : 1)))} aria-label="Decrease quantity"><Minus /></button><span>{quantity}</span><button type="button" onClick={() => setQuantity((value) => value + 1)} aria-label="Increase quantity"><Plus /></button></div>
              </div>
              {product.unit === "kg" && <><div className="product-weight-large">{quantity}<small>kg</small></div><input id="product-quantity-range" type="range" min="1" max="50" value={Math.min(quantity, 50)} onChange={(event) => setQuantity(Number(event.target.value))} className="product-weight-range" /><p className="product-quantity-hint">Adjust the quantity to see your estimated earnings.</p></>}
            </div>

            <label className={`product-photo-upload ${photo ? "has-photo" : ""}`}>
              <input type="file" accept="image/*" onChange={handlePhoto} />
              {photo ? <><img src={photo.url} alt="Pickup item preview" /><span><strong>{photo.file.name}</strong><small>Photo added · Tap to replace</small></span><Check /></> : <><span className="product-upload-icon"><Camera /></span><span><strong>Upload a photo of your item</strong><small>Optional · JPG or PNG</small></span><Upload className="product-upload-action" /></>}
            </label>

            <div className="product-estimate-card">
              <div><p>Estimated earnings <span>(indicative)</span></p><strong>{estimatedText}</strong></div><ShieldCheck aria-hidden="true" />
              <small>Final weighing and payment will be confirmed at pickup.</small>
            </div>

            <div className="product-detail-actions">
              <button type="button" onClick={addItem} className="product-add-button"><Plus /><span>Add to Pickup</span></button>
              <Link to={categoryPath} className="product-continue-link">Continue browsing items <ArrowRight /></Link>
            </div>
            <div className="product-trust-note"><Truck /><span>Free doorstep pickup</span><span>·</span><Weight /><span>Verified weighing</span></div>
          </section>
        </div>

        <PickupDetails product={product} />
      </div>
      <CollectionSection />
      <div className="product-detail-shell"><RecommendedProducts products={recommendations} /></div>

      <div className="product-mobile-sticky-action">
        <div><small>Est. earnings</small><strong>{estimatedText}</strong></div>
        <button type="button" onClick={addItem}><Plus /><span>Add to Pickup</span></button>
      </div>
    </main>
  </>;
}
