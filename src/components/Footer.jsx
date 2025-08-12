import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <div className="container py-8 text-gray-500 text-sm">
      <Link to="/">
        Chatbot Private Limited &copy; 2025 - All rights reserved
      </Link>
    </div>
  );
};

export default Footer;
