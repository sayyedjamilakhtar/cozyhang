import { useParams } from "react-router-dom";

const Room = () => {
  const params = useParams();
  const roomId = params.roomId;
  return (
    <>
      <div>Room: {roomId}</div>
    </>
  );
};

export default Room;
