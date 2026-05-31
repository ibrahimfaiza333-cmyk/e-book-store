import { FaWhatsapp } from "react-icons/fa"
import {phoneNumber} from "../../utils/constants"
const WhatsAppButton = () => {

  return (
    <a
      href={`https://wa.me/${phoneNumber}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-9999 bg-green-500 text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform"
    >
      <FaWhatsapp size={30} />
    </a>
  )
}

export default WhatsAppButton