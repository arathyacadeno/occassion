export interface CustomerReviewItem {
  id: string;
  name: string;
  rating: number;
  feedback: string;
  arrangementTitle: string;
  arrangementImage: string;
  avatarBg: string;
  avatarColor: string;
  dateBadge?: string;
  verified: boolean;
}

export const CUSTOMER_REVIEWS: CustomerReviewItem[] = [
  {
    id: "review-1",
    name: "MOHAMMED JINSIL VP",
    rating: 5,
    feedback:
      "Beautiful flowers and excellent service! They made a custom peach colour arrangement for me and it turned out absolutely perfect. The flowers were fresh, elegant, and exactly how we wanted. Highly recommended for anyone looking for unique and beautiful flower arrangements.",
    arrangementTitle: "Custom Peach Colour Arrangement",
    arrangementImage:
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-rose-garden-bliss.png",
    avatarBg: "linear-gradient(135deg, #FF6B8B, #FF8E53)",
    avatarColor: "#FFFFFF",
    dateBadge: "Custom Floral Order",
    verified: true,
  },
  {
    id: "review-2",
    name: "Rajesh Ram",
    rating: 5,
    feedback:
      "Professional, timely and the arrangement was beautiful and fresh. Second time I am using them. Highly recommended.",
    arrangementTitle: "Fresh Floral Bouquet",
    arrangementImage:
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
    avatarBg: "linear-gradient(135deg, #4FACFE, #00F2FE)",
    avatarColor: "#FFFFFF",
    dateBadge: "Repeat Customer",
    verified: true,
  },
  {
    id: "review-3",
    name: "Customer Review",
    rating: 5,
    feedback:
      "I want to express my sincere gratitude for the timely delivery of the wreath. The wreath was beautifully arranged. I am truly grateful for your efforts. Thank you once again for your excellent service.",
    arrangementTitle: "Sympathy Floral Wreath",
    arrangementImage:
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647450/occasions/products/wreath/wreath-side-view-elegant-white-floral-wreath-on-white-background.png",
    avatarBg: "linear-gradient(135deg, #8E2DE2, #4A00E0)",
    avatarColor: "#FFFFFF",
    dateBadge: "Verified Delivery",
    verified: true,
  },
  {
    id: "review-4",
    name: "Rohini Krishnan",
    rating: 5,
    feedback:
      "In a very short notice did a perfect job delivering flowers with idol on my mother's 80th birthday. Thank you.",
    arrangementTitle: "80th Birthday Special Blooms",
    arrangementImage:
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-basket.jpg",
    avatarBg: "linear-gradient(135deg, #F093FB, #F5576C)",
    avatarColor: "#FFFFFF",
    dateBadge: "Birthday Celebration",
    verified: true,
  },
  {
    id: "review-5",
    name: "Ranjith",
    rating: 5,
    feedback:
      "For our son's first birthday, we asked Sreejesh and team to help with the flower decorations. He was extremely professional, courteous and helpful in staging our home exactly as planned. We are extremely happy with the work he did and it made our son's day as special as we hoped it would be. Thank you very much and we wish you the best.",
    arrangementTitle: "1st Birthday Home Staging & Decor",
    arrangementImage:
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647424/occasions/products/stage-decor/stage-decor-7.jpg",
    avatarBg: "linear-gradient(135deg, #11998E, #38EF7D)",
    avatarColor: "#FFFFFF",
    dateBadge: "Event Staging & Decor",
    verified: true,
  },
];
