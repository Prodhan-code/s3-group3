import { Link } from 'react-router'
import VendorRating from '../features/ratings_reviews/VendorRating.jsx'

function VendorCard({ vendor }) {
  return (
    <Link className="card vendor-card" to={`/vendor/${vendor.id}`}>
      <div className="thumb" aria-hidden="true">
        {vendor.name.charAt(0)}
      </div>

      <div>
        <h3>{vendor.name}</h3>
       <VendorRating vendorId={vendor.id} /> 
        <p className="muted">{vendor.location}</p>
        <p className="muted">Open: {vendor.openHours}</p>

        <span className={vendor.isOpen ? 'status open' : 'status closed'}>
          {vendor.isOpen ? 'Open now' : 'Closed'}
        </span>
      </div>
    </Link>
  )
}

export default VendorCard