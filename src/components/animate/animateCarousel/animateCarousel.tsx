import { Carousel } from "antd";
import "../animate.css"
import { Link } from "react-router";

const items = [
    {
        title: "彻夜之歌第二季",
        id:1,
        to: "/animatePlayer?id=1"
    },
    {
        title: "彻夜之歌第一季",
        id:3,
        to: "/animatePlayer?id=3"
    }
]

function AnimateCarousel() {
    const setHoverBackground = (src: string | null) => {
        if (src) {
            document.body.style.setProperty("--page-bg-hover", `url('${src}')`)
            document.body.classList.add("page-bg-show")
        } else {
            document.body.classList.remove("page-bg-show")
        }
    }

    return (
        <Carousel autoplay arrows className="Carousel">
            {items.map((item, index) => (
                <Link
                    key={`${item.title}-${index}`}
                    to={item.to}
                    className="carouselItem"
                    target="_blank"
                    onMouseEnter={() => {
                            setHoverBackground(`/static/animate/carousel/${item.id}/hover-bg.png`)
                        }}
                        onMouseLeave={() => {
                            setHoverBackground(null)
                        }}
                        onClick={()=>{
                            setHoverBackground(null)
                        }}
                >
                    <img src={`/static/animate/carousel/${item.id}/bg.png`} className="bg" />
                    <p className="mobileTitle">{item.title}</p>
                    <div
                        className="cardOverlay"
                    >
                        <img src={`/static/animate/${item.id}/card-cover.png`} />
                        <p>{item.title}</p>
                    </div>
                </Link>
            ))}
        </Carousel>
    )
}

export default AnimateCarousel