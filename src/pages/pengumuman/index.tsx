import PublicationPage from "@/components/portal/PublicationPage";
import { publicationProps } from "@/utils/publications";
export const getServerSideProps = publicationProps(false, false);
export default PublicationPage;
