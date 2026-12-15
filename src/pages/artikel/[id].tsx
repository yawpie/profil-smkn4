import PublicationPage from "@/components/portal/PublicationPage";
import { publicationProps } from "@/utils/publications";
export const getServerSideProps = publicationProps(true, true);
export default PublicationPage;
