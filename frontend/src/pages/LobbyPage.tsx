import { useParams } from "react-router";
import { useState, type ChangeEvent, type SubmitEvent } from "react";
import { useNavigate } from "react-router";

const LobbyPage = () => {
  const { roomCode } = useParams();
  console.log(roomCode);

  const [displayName, setDisplayName] = useState("");

  const navigate = useNavigate();

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    setDisplayName(e.target.value);
    console.log(e.target.value);
  };

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigate("/room");
  };

  return (
    <>
      <div className="bg-black">
        {/* column 1  */}
        <div></div>

        {/* column 2 */}
        <div>
          {/* Your Display Name  */}
          <div>
            <form onSubmit={handleSubmit}>
              <label htmlFor="displayName">Your display name</label>
              <input type="text" id="displayName" onChange={handleChange} />

              <button type="submit">Enter Room</button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default LobbyPage;
