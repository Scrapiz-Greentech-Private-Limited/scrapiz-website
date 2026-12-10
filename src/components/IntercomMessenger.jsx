import { useEffect } from 'react';
import Intercom from '@intercom/messenger-js-sdk';

const INTERCOM_APP_ID = 'in17traa';

function IntercomMessenger() {
  useEffect(() => {
    Intercom({ app_id: INTERCOM_APP_ID });
  }, []);

  return null;
}

export default IntercomMessenger;