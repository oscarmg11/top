import type { LoaderFunctionArgs } from 'react-router';
import { requireChatGPTUser } from '../chatgpt-auth';
import ProfileEditor from '../editor/ProfileEditor';

export function loader({ request }: LoaderFunctionArgs) {
  requireChatGPTUser(request);
  return null;
}

export default ProfileEditor;
