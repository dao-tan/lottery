import { useQuery } from '@tanstack/react-query';
import { RelationshipService } from './relationship.service';



const enum RelationshipKey {
  relationship = 'relationship',
}

const useGetRelationship = () => {
  return useQuery({
    queryKey: [RelationshipKey.relationship],
    queryFn: () => RelationshipService.getRelationship(),
  });
};
export const useRelationship = () => {
  return {
   useGetRelationship,  };
};