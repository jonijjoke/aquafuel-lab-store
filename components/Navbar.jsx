'use client';
import React from 'react';
import Link from 'next/link';
import { AiOutlineShopping } from 'react-icons/ai';
import  Cart from './Cart';
import { useStateContext } from '@/context/StateContext';

const Navbar = () => {
  const { showCart, setShowCart, totalQuantities } = useStateContext();

  return (
      <div>
        <div className='navbar-container'>
        <p className='logo'>
            <Link href='/'>Aquafuel Lab</Link>
        </p>
        <div className='shop-about'>
            <p className='shop'>
                <Link href='/#products-container' 
                    onClick={(e) => {
                    const el = document.getElementById('products-container');
                         if (el) {
                            e.preventDefault();
                            el.scrollIntoView({ behavior: 'smooth' });
                        }
             }}
                >Shop</Link>
            </p>
            <p className='about'>
                <Link href='/'>About</Link>
            </p>
        </div>

        <button
            type='button'
            className='cart-icon'
            onClick={() => setShowCart(true)}
        >
            <AiOutlineShopping />
            <span className='cart-item-qty'>{totalQuantities}</span>
        </button>
        
        </div>
        {showCart && <Cart />}
    </div>  
        )
};

export default Navbar;