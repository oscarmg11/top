import { requireChatGPTUser } from '../chatgpt-auth';
import ProfileEditor from './ProfileEditor';
export const dynamic = 'force-dynamic';
export default async function EditorPage() {
  await requireChatGPTUser('/editor');
  return <ProfileEditor />;
}
