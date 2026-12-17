import PublicationPage from "@/components/portal/PublicationPage";
import { publicationProps } from "@/utils/publications";
export const getServerSideProps = publicationProps(false, true);
export default PublicationPage;
