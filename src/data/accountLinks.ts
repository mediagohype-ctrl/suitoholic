export const ACCOUNT_LINK_GROUPS = [
  { title: "Your Orders", links: [["My Orders", "/orders"], ["Track Orders", "/track-order"], ["Returns & Exchanges", "/returns"], ["Buy Again", "/orders"]] },
  { title: "Your Account", links: [["Profile Details", "/account?tab=profile"], ["Saved Addresses", "/saved-addresses"], ["Payment Options", "/checkout"], ["Sign-In & Security", "/account?tab=profile#account-security"]] },
  { title: "Your Collection", links: [["Wishlist & Saved Products", "/wishlist"], ["Cart", "/cart"]] },
  { title: "Customer Support", links: [["Contact Us", "/contact"], ["Help Centre", "/faq"], ["Shipping & Delivery", "/shipping"], ["Returns & Exchanges", "/returns"]] },
] as const;
