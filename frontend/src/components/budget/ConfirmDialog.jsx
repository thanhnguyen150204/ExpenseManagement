import React from 'react';
import { IoCloseOutline, IoWarningOutline } from 'react-icons/io5';

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-[24px] w-full max-w-[400px] shadow-2xl animate-[fadeSlideDown_0.2s_ease-out] overflow-hidden">
        <div className="p-7 flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-5">
            <IoWarningOutline size={32} />
          </div>
          
          <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
          <p className="text-sm text-gray-500 max-w-[280px]">
            {message}
          </p>
        </div>

        <div className="flex border-t border-gray-100">
          <button 
            onClick={onClose}
            className="flex-1 py-4 text-gray-600 font-semibold hover:bg-gray-50 transition-colors"
          >
            Hủy
          </button>
          <div className="w-px bg-gray-100"></div>
          <button 
            onClick={onConfirm}
            className="flex-1 py-4 text-red-600 font-bold hover:bg-red-50 transition-colors"
          >
            Xóa
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
