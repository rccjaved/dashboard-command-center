// Pagination.jsx
import React from 'react';
import { MdOutlineKeyboardDoubleArrowLeft, MdOutlineKeyboardDoubleArrowRight } from "react-icons/md";

const Pagination = ({ pageNumber, setPageNumber, totalItem, perPage, showItem }) => {
    let totalPage = Math.ceil(totalItem / perPage);
    
    // Calculate start page based on current position
    let startPage = Math.max(1, pageNumber - Math.floor(showItem / 2));
    let endPage = Math.min(totalPage, startPage + showItem - 1);
    
    // Adjust if we're near the end
    if (endPage - startPage < showItem - 1) {
        startPage = Math.max(1, endPage - showItem + 1);
    }

    const createBtn = () => {
        const btns = [];
        for (let i = startPage; i <= endPage; i++) {
            btns.push(
                <li 
                    key={i}
                    onClick={() => setPageNumber(i)} 
                    className={`${pageNumber === i 
                        ? 'bg-indigo-300 shadow-lg shadow-indigo-300/50 text-white' 
                        : 'bg-slate-600 hover:bg-indigo-400 shadow-lg hover:shadow-indigo-500/50 hover:text-white text-[#d0d2d6]'
                    } w-[33px] h-[33px] rounded-full flex justify-center items-center cursor-pointer`}
                >
                    {i}                    
                </li>
            );
        }
        return btns;
    }

    return (
        <ul className='flex gap-3'>
            {pageNumber > 1 && (
                <li 
                    onClick={() => setPageNumber(pageNumber - 1)} 
                    className='w-[33px] h-[33px] rounded-full flex justify-center items-center bg-slate-300 text-[#000000] cursor-pointer'
                >
                    <MdOutlineKeyboardDoubleArrowLeft />
                </li>
            )}
            
            {createBtn()}
            
            {pageNumber < totalPage && (
                <li 
                    onClick={() => setPageNumber(pageNumber + 1)} 
                    className='w-[33px] h-[33px] rounded-full flex justify-center items-center bg-slate-300 text-[#000000] cursor-pointer'
                >
                    <MdOutlineKeyboardDoubleArrowRight />
                </li>
            )}
        </ul>
    );
};

export default Pagination;