import React from 'react'

function Footer({ isDark }) {
  return (
    <footer className={`${isDark ? "bg-[#1a1d2e] border-t border-white/[0.07]" : "bg-white border-t border-gray-200"}  px-6 py-1.5 flex items-center justify-between hidden md:flex`}>
      {/*  <img src={} alt="" className="h-6 object-contain" /> */}
      <p className="text-slate-500 text-[11px]">
        {new Date().getFullYear()} All rights reserved.
      </p>
    </footer>
  );
}

export default Footer;