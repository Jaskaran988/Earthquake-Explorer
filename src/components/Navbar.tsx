import React from "react";

type Props = {};

const Navbar: React.FC<Props> = () => {
  return (
    <div className="p-4 bg-gray-100 min-h-screen">
        <h1 className="text-2xl font-semibold mb-4">Earthquake Explorer</h1>
</div>
  );
};

export default Navbar;
