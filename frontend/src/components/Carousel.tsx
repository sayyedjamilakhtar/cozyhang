const Carousel = () => {
  interface carouselItem {
    title: string;
    description: string;
  }

  const carouselItem: carouselItem[] = [
    {
      title: "London",
      description: "Beautiful City",
    },
    {
      title: "New York",
      description: "Beautiful City",
    },
    {
      title: "Los Angeles",
      description: "Beautiful City",
    },
    {
      title: "California",
      description: "Beautiful City",
    },
  ];

  return (
    <>
      <div>
        {/* card stack  */}

        {carouselItem.map((item: any) => {
          console.log(item.title);
        })}
      </div>
    </>
  );
};

export default Carousel;
