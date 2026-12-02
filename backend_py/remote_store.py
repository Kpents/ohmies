"""Caller-scoped Supabase persistence for hosts without durable disks."""
class SupabaseStore:
    def __init__(self, client, env):
        self.client=client
        self.base=env['SUPABASE_URL'].rstrip('/')+'/rest/v1'
        self.key=env['SUPABASE_ANON_KEY']

    def headers(self, token):
        if not token:
            raise ValueError('A verified student session is required.')
        return {'apikey':self.key,'Authorization':token,'Content-Type':'application/json'}

    async def consume(self, token, kind):
        response=await self.client.post(self.base+'/rpc/consume_ohmies_usage',
            headers=self.headers(token),json={'p_kind':kind},timeout=10)
        if not response.is_success:
            raise ValueError('Usage verification is unavailable.')
        result=response.json()
        if type(result) is not bool:
            raise ValueError('Usage verification returned an invalid result.')
        return result

    async def feedback(self, token, user_id, kind, text, course):
        headers={**self.headers(token),'Prefer':'return=representation'}
        response=await self.client.post(self.base+'/student_feedback',headers=headers,
            json={'user_id':user_id,'type':kind,'text':text,'course':course},timeout=10)
        if not response.is_success:
            raise ValueError('Feedback storage is unavailable.')
        records=response.json()
        if not isinstance(records,list) or not records or not isinstance(records[0],dict) or not isinstance(records[0].get('id'),str):
            raise ValueError('Feedback storage returned an invalid result.')
        return records[0]['id']

    def close(self):
        pass
