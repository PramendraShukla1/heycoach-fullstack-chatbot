import { Link } from "react-router-dom";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  UserButton,
  useUser,
} from "@clerk/clerk-react";

const Navbar = () => {
  const { isLoaded, isSignedIn, user } = useUser();
  return (
    <div className="py-4 border-b border-gray-400 flex justify-between items-center">
      <Link
        to="/"
        className="text-2xl font-semibold hover:text-blue-500 duration-200"
      >
        Chatbot
      </Link>
      <div className="flex flex-row gap-4">
        <SignedOut>
          <SignInButton className="cursor-pointer border py-2 px-6 rounded-xl border-gray-200 hover:border-gray-600 duration-300 font-semibold text-sm" />
        </SignedOut>
        <SignedIn>
          {isLoaded && isSignedIn && (
            <div className="flex items-center gap-2">
              <UserButton />
            </div>
          )}
        </SignedIn>
      </div>
    </div>
  );
};

export default Navbar;
