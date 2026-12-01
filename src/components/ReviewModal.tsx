'use client';

import React, { useState } from 'react';
import { X, Star, Send, Loader2 } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

export const ReviewModal: React.FC = () => {
  const {
    isReviewModalOpen, setIsReviewModalOpen,
    selectedProduct, addReview,
    currentUser, setIsAuthModalOpen,
  } = useShop();

  const [rating,  setRating]  = useState(0);
  const [hovered, setHovered] = useState(0);
  const [title,   setTitle]   = useState('');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  if (!isReviewModalOpen || !selectedProduct) return null;

  // ── Require login to leave a review ──────────────────────────────────────
  if (!currentUser) {
    return (
      <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center px-4" role="dialog" aria-label="Write a review">
        <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl p-8 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
            <Star size={28} className="text-[#F5A623]" />
          </div>
          <h2 className="font-heading font-bold text-[#1A1A1A] text-lg mb-2">Sign in to leave a review</h2>
          <p className="text-sm text-gray-500 mb-6">You need to be logged in to write a review for this product.</p>
          <div className="flex gap-3">
            <button
              onClick={() => setIsReviewModalOpen(false)}
              className="flex-1 border border-gray-200 text-gray-600 font-semibold py-2.5 rounded-full text-sm hover:bg-gray-50 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={() => { setIsReviewModalOpen(false); setIsAuthModalOpen(true); }}
              className="flex-1 bg-[#C0392B] hover:bg-[#922B21] text-white font-bold py-2.5 rounded-full text-sm transition-all active:scale-95"
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (rating === 0) { setError('Please select a star rating.'); return; }
    const trimmedComment = comment.trim();
    if (trimmedComment.length < 10) { setError('Review must be at least 10 characters.'); return; }
    if (trimmedComment.length > 2000) { setError('Review is too long (max 2000 characters).'); return; }
    const trimmedTitle = title.trim().slice(0, 200);

    const stripTags = (str: string) => str.replace(/<[^>]*>/g, '').trim();

    setLoading(true);
    try {
      await addReview({
        productId:        selectedProduct.id,
        userId:           currentUser.id,
        userName:         currentUser.fullName,
        rating,
        title:            stripTags(trimmedTitle) || undefined,
        comment:          stripTags(trimmedComment),
        verifiedPurchase: false,
      });
      setRating(0);
      setHovered(0);
      setTitle('');
      setComment('');
      setIsReviewModalOpen(false);
    } catch (err: any) {
      setError(err.message || 'Could not submit review. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const activeRating = hovered || rating;

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center px-4 py-6"
      role="dialog"
      aria-label="Write a review"
      onClick={e => { if (e.target === e.currentTarget) setIsReviewModalOpen(false); }}
    >
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-fade-in max-h-[95dvh] flex flex-col">

        {/* Header */}
        <div className="bg-gradient-to-r from-[#922B21] to-[#C0392B] px-6 py-5 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="font-heading font-bold text-white text-lg">Write a Review</h2>
            <p className="text-white/60 text-xs truncate max-w-[240px]">{selectedProduct.name}</p>
          </div>
          <button
            onClick={() => setIsReviewModalOpen(false)}
            className="p-2 rounded-full hover:bg-white/20 transition-colors text-white"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">

          {/* Star rating */}
          <div>
            <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-3">
              Your Rating <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHovered(star)}
                  onMouseLeave={() => setHovered(0)}
                  className="p-1 transition-transform hover:scale-125 active:scale-95"
                  aria-label={`${star} star${star > 1 ? 's' : ''}`}
                >
                  <Star
                    size={32}
                    className={`transition-colors ${
                      star <= activeRating
                        ? 'fill-[#F5A623] text-[#F5A623]'
                        : 'text-gray-200 hover:text-[#F5A623]'
                    }`}
                  />
                </button>
              ))}
              {activeRating > 0 && (
                <span className="text-sm text-gray-500 ml-2">
                  {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][activeRating]}
                </span>
              )}
            </div>
          </div>

          {/* Review title */}
          <div>
            <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">
              Review Title <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value.slice(0, 200))}
              placeholder='e.g. "Absolutely beautiful quality!"'
              className="w-full border border-red-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#C0392B] focus:ring-2 focus:ring-red-100 transition-all"
              maxLength={200}
            />
          </div>

          {/* Review comment */}
          <div>
            <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">
              Your Review <span className="text-red-500">*</span>
            </label>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value.slice(0, 2000))}
              placeholder="Tell other customers about your experience with this product — quality, fit, delivery, how it looks in person..."
              rows={4}
              className="w-full border border-red-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#C0392B] focus:ring-2 focus:ring-red-100 transition-all resize-none"
              maxLength={2000}
              required
            />
            <p className="text-[10px] text-gray-400 text-right mt-1">{comment.length}/2000</p>
          </div>

          {/* Reviewer name (read-only from account) */}
          <div className="bg-red-50 rounded-xl px-4 py-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#C0392B] to-[#F5A623] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {currentUser.fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-xs font-bold text-[#1A1A1A]">{currentUser.fullName}</p>
              <p className="text-[10px] text-gray-400">Review will be posted under your name</p>
            </div>
          </div>

          {/* Error */}
          {error && (
            <p className="text-red-500 text-xs bg-red-50 border border-red-200 rounded-xl px-4 py-2">
              ⚠️ {error}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || rating === 0 || comment.trim().length < 10}
            className="w-full bg-[#C0392B] hover:bg-[#922B21] disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold py-3.5 rounded-full transition-all text-sm flex items-center justify-center gap-2 active:scale-95 disabled:cursor-not-allowed"
          >
            {loading
              ? <><Loader2 size={16} className="animate-spin" /> Submitting...</>
              : <><Send size={16} /> Submit Review</>
            }
          </button>

          <p className="text-[10px] text-gray-400 text-center">
            Reviews are public and help other customers make informed decisions.
            Please be honest and respectful.
          </p>
        </form>
      </div>
    </div>
  );
};
