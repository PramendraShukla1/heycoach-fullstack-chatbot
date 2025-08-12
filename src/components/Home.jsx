import React from "react";
import { useUser } from "@clerk/clerk-react";
import { useState } from "react";

const Home = () => {
  const { isSignedIn, user } = useUser();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isSignedIn) return;

    try {
      setLoading(true);
      const res = await fetch("http://localhost:4000/api/query", {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          fullName: user?.fullName || "",
          query,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to send the query!");
      }

      setResponse(data.response);
    } catch (error) {
      console.log(error);
      setResponse("Error: ", error);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="container mt-20 min-h-96 flex flex-col gap-10 justify-start items-center">
      <h1 className="text-4xl font-semibold text-gray-600">
        Write Your Query Below
      </h1>
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md flex flex-col gap-4"
      >
        <textarea
          className="w-full h-40 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 p-2 text-gray-800 text-sm"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        ></textarea>
        <button
          type="submit"
          className={`mt-4 px-6 py-2 rounded-md text-sm transition duration-300 ${
            !isSignedIn
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-500 hover:bg-blue-600 text-white cursor-pointer"
          }`}
        >
          {loading
            ? "Submitting..."
            : isSignedIn
            ? "Submit"
            : "Sign in to Submit"}
        </button>
      </form>

      {response && (
        <div className="mt-6 p-4 border rounded-md bg-gray-50 w-full max-w-md">
          <strong>Response: </strong>
          {response}
        </div>
      )}
    </div>
  );
};

export default Home;
