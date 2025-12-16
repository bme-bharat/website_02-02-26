"use client";

import { AuthContext } from "@/app/context/AuthContext";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
// import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } 
//   from "@/app/components/FAQ/accordion"

import {
  HelpCircle,
  Smartphone,
  Briefcase,
  ShoppingCart,
  BookOpen,
  Users,
  Rocket,
  Mail,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useContext, useEffect } from "react";

export function AccordianFAQ() {

  const { user } = useContext(AuthContext)
  const user_type = user?.user_type;

  const navigateToHelpCenter = () => {

    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/help-center`);
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/help-center`);
      } else {
        return router.push(`/admin-dashboard/help-center`);
      }
    }
   return router.push(`/help-center`);
  };

  const categories = [
    {
      name: "General",
      icon: <HelpCircle className="h-5 w-5" />,
      items: [
        {
          question: "What is the BME Bharat App?",
          answer:
            "BME Bharat is India's first dedicated app for the biomedical and healthcare equipment industry, offering jobs, marketplace listings, training, resources, and a knowledge-sharing forum.",
        },
        {
          question: "Who can use the BME Bharat App?",
          answer:
            "Biomedical engineers, students, professionals, medical equipment companies, service providers, dealers, and startups can all benefit from the app.",
        },
        {
          question: "Is BME Bharat free to use?",
          answer:
            "Yes, the core features of BME Bharat are free to use. Some premium services may have associated costs.",
        },
        {
          question: "Which platforms is BME Bharat available on?",
          answer:
            "BME Bharat is available on Android (Google Play Store) and iOS (Apple App Store).",
        },
        {
          question: "Is the app only for Indian users?",
          answer:
            "The app is primarily focused on India but is open to international users interested in the Indian biomedical ecosystem.",
        },
      ],
    },
    {
      name: "Jobs & Careers",
      icon: <Briefcase className="h-5 w-5" />,
      items: [
        {
          question: "How can I apply for biomedical jobs through the app?",
          answer:
            "You can explore job listings, filter by location or experience, and apply directly within the app.",
        },
        {
          question: "Can I find internships or research roles in BME Bharat?",
          answer:
            "Yes, the job portal includes internships, research collaborations, and fresher opportunities.",
        },
        {
          question: "Do companies verify the jobs listed on the app?",
          answer:
            "Yes, BME Bharat verifies company listings to ensure authenticity and reliability.",
        },
        {
          question: "How do I receive job alerts?",
          answer:
            "You can enable notifications and follow relevant job categories to get real-time alerts.",
        },
        {
          question: "Can companies post jobs for free?",
          answer:
            "Yes, basic job posting is free for verified companies. Premium packages offer better visibility.",
        },
      ],
    },
    {
      name: "Marketplace",
      icon: <ShoppingCart className="h-5 w-5" />,
      items: [
        {
          question:
            "What types of biomedical equipment can I find on the app?",
          answer:
            "Diagnostic tools, surgical devices, lab equipment, hospital furniture, consumables, and homecare devices are listed.",
        },
        {
          question: "How do I list my biomedical products on the marketplace?",
          answer:
            "Register as a company, go to the marketplace section, and create a verified listing with product details and images.",
        },
        {
          question: "Can I contact sellers directly?",
          answer:
            "Yes, buyers can connect with sellers via direct messaging or inquiry forms within the app.",
        },
        {
          question: "Is there a verification process for sellers?",
          answer:
            "Yes, BME Bharat manually verifies sellers to ensure quality and authenticity.",
        },
        {
          question: "Can service providers also list their offerings?",
          answer:
            "Yes, installation, maintenance, repair, and calibration service providers can list and promote their services.",
        },
      ],
    },
    {
      name: "Training & Resources",
      icon: <BookOpen className="h-5 w-5" />,
      items: [
        {
          question: "Does BME Bharat offer biomedical training?",
          answer:
            "BME Bharat connects users with verified training providers and certification programs.",
        },
        {
          question: "Can I access learning materials through the app?",
          answer:
            "Yes, the app offers manuals, standards, presentations, research papers, and other learning resources.",
        },
        {
          question: "Are the training providers verified?",
          answer:
            "All training partners and listed providers are screened before approval.",
        },
        {
          question: "Can I download documents and study materials?",
          answer:
            "Yes, most resources are downloadable for registered users.",
        },
        {
          question: "Is there any cost for accessing resources?",
          answer:
            "Many resources are free; some premium content may require payment.",
        },
      ],
    },
    {
      name: "Community & Support",
      icon: <Users className="h-5 w-5" />,
      items: [
        {
          question: "What is the BME Bharat Knowledge Forum?",
          answer:
            "It's a space where users can ask questions, share insights, solve problems, and collaborate with others in the biomedical field.",
        },
        {
          question: "Who can participate in the forum?",
          answer:
            "Anyone with a verified profile — student, professional, or company — can contribute.",
        },
        {
          question: "Can I get mentorship through the app?",
          answer:
            "Yes, you can connect with experts, professors, and industry professionals via the forum.",
        },
        {
          question: "Are discussions moderated?",
          answer:
            "Yes, to ensure relevance, accuracy, and professional conduct.",
        },
        {
          question: "How can I get support if I face a technical issue?",
          answer:
            "Reach out through the in-app support section or email the support team.",
        },
      ],
    },
    {
      name: "Technical & Others",
      icon: <Smartphone className="h-5 w-5" />,
      items: [
        {
          question: "Is there a web version of BME Bharat?",
          answer: "Yes, visit web.bmebharat.com for limited browser access.",
        },
        {
          question:
            "Can I update my company or personal profile after registration?",
          answer:
            "Yes, profiles can be edited at any time through the app settings.",
        },
        {
          question: "How does BME Bharat ensure user data is protected?",
          answer:
            "BME Bharat follows industry-standard data privacy and security protocols to protect user information.",
        },
        {
          question: "Can startups use BME Bharat to promote their products?",
          answer:
            "Yes, startups can showcase their products, hire talent, and engage in community discussions to build visibility.",
        },
      ],
    },
  ];

  const router = useRouter()

  // Inject FAQ JSON-LD
  useEffect(() => {
    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: categories
        .flatMap((cat) => cat.items)
        .map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
    };

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.innerHTML = JSON.stringify(faqSchema);
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, []);

  return (
    <section className=" w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 bg-bme_white">
      <div className="text-center my-10 mt-5">
        <span className="inline-block px-3 py-1 text-xl font-medium rounded-full bg-blue-100 dark:bg-black dark:text-white text-bme_blue mb-4">
          Frequently Asked Questions
        </span>
        <p className="max-w-2xl mx-auto text-base text-gray-600 dark:text-white">
          Find answers to common questions about India's premier biomedical
          platform
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((category, idx) => (
          <div
            key={idx}
            className="bg-bme_white rounded-xl dark:rounded-none border border-gray-200 hover:border-blue-300 transition-all hover:shadow-lg"
          >
            <div className="flex items-center gap-4 bg-bme_grey px-6 py-4 border-b rounded-xl">
              <div className="p-2.5 bg-bme_white rounded-lg shadow-sm border border-gray-200">
                {category.icon}
              </div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {category.name}
              </h2>
            </div>

            <Accordion type="multiple" className="px-4 py-2 space-y-2">
              {category.items.map((item, qIndex) => (
                <AccordionItem
                  key={qIndex}
                  value={`item-${idx}-${qIndex}`}
                  className="border-b last:border-none"
                >
                  <AccordionTrigger className="py-3 px-2 text-left">
                    <h3 className="text-base font-medium text-gray-800 dark:text-white group-hover:text-bme_blue transition-colors">
                      {item.question}
                    </h3>
                  </AccordionTrigger>
                  <AccordionContent className="px-2 pb-3 text-gray-600 leading-relaxed">
                    <div className="bg-bme_grey rounded-lg p-3">
                      {item.answer}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        ))}
      </div>

      <div className="mt-10 text-center">
        <div className="max-w-2xl mx-auto bg-bme_white rounded-xl shadow-md p-8 border border-gray-100">
          <div className="flex flex-col items-center">
            <h3 className="text-xl font-bold text-bme_blue dark:text-white mb-2">
              Still have questions?
            </h3>
            <p className="text-gray-600 dark:text-white mb-6">
              Can't find the answer you're looking for? Our support team is here
              to help.
            </p>
            <button onClick={() => navigateToHelpCenter()} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-gradient-to-r bg-bme_blue text-white font-medium hover:from-blue-700 transition-all shadow-md hover:shadow-lg">
              <Rocket className="w-5 h-5 fill-white" />
              Contact Support
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
