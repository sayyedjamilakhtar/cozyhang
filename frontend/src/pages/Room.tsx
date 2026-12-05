import { useParams } from "react-router-dom";

const Room = () => {
  const params = useParams<{ roomCode: string }>();
  const roomCode = params.roomCode;

  return (
    <>
      <div>Room: {roomCode}</div>
    </>
  );
};

export default Room;
