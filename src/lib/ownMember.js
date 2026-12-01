/** True when this member record belongs to the signed-in person (by account; by email only
 *  when the record has no account and both emails exist). */
export const isOwnMemberRecord = (member, user) =>
  !!member && !!user && (
    (member.user_id != null && Number(member.user_id) === Number(user.id)) ||
    (member.user_id == null && !!member.email && !!user.email && member.email === user.email)
  );
