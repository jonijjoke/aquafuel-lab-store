import React from 'react'
import Link from 'next/link'
import { urlFor } from '@/lib/client'
import Navbar from '@/components/Navbar'


const HeroBanner = ({ heroBanner }) => {
  if (!heroBanner) {
    return <div>No banner data available</div>;
  }


  const imageUrl = heroBanner.image ? urlFor(heroBanner.image).url() : '/default-image.jpg';

  return (
    <div className='hero-banner-container'>
        <Navbar />
        <div className='hero-image-wrapper'>    
            <img
            src={imageUrl}
            alt="Banner Image"
            className="hero-banner-image"
            />
        </div>
        <div className='text-container'>
            {heroBanner.smallText ? <p className='hero-kicker'>{heroBanner.smallText}</p> : null}
            {heroBanner.largeText1 ? <h1>{heroBanner.largeText1}</h1> : null}
            {heroBanner.buttonText ? (
                <Link href={heroBanner.product ? `/product/${heroBanner.product}` : '/'}>
                    <button type='button'>{heroBanner.buttonText}</button>
                </Link>
            ) : null}
        </div>
      
    </div>
  )
}

export default HeroBanner
