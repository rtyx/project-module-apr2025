import { Skeleton, Table } from '@mantine/core';

export const ArtworkTableSkeleton = () => {
  return (
    <Table>
      <Table.Thead>
        <Table.Tr>
          <Table.Th></Table.Th>
          <Table.Th>Titel</Table.Th>
          <Table.Th>Personen</Table.Th>
          <Table.Th>Datierung</Table.Th>
          <Table.Th>Medium</Table.Th>
          <Table.Th>Inventarnummer</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {Array.from({ length: 6 }).map((_, index) => (
          <Table.Tr key={index}>
            <Table.Td>
              <Skeleton height={100} width={100} radius="md" />
            </Table.Td>
            <Table.Td>
              <Skeleton height={20} width="80%" />
              <Skeleton height={16} width="60%" mt={4} />
            </Table.Td>
            <Table.Td>
              <Skeleton height={16} width="70%" />
              <Skeleton height={16} width="50%" mt={4} />
            </Table.Td>
            <Table.Td>
              <Skeleton height={16} width="40%" />
            </Table.Td>
            <Table.Td>
              <Skeleton height={16} width="60%" />
            </Table.Td>
            <Table.Td>
              <Skeleton height={20} width={80} />
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
};
