// import JoinPopup from "../components/homepage/JoinPopup";

const HomePage = () => {
  return (
    <>
      {/* <JoinPopup /> */}
      <div className="flex flex-col items-center justify-center h-screen">
        <h1 className="text-4xl font-bold">Welcome to CozyHang</h1>
        <p className="text-lg text-gray-600">Join a room to start chatting</p>
        <button className="bg-blue-500 text-white p-2 rounded-md">Join</button>
      </div>
    </>
  );
};

export default HomePage;
