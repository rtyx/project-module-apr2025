import { Skeleton, Table } from '@mantine/core';

export function PersonsTableSkeleton() {
  return (
    <Table>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>
            <Skeleton height={20} width={100} />
          </Table.Th>
          <Table.Th>
            <Skeleton height={20} width={100} />
          </Table.Th>
          <Table.Th>
            <Skeleton height={20} width={100} />
          </Table.Th>
          <Table.Th>
            <Skeleton height={20} width={100} />
          </Table.Th>
          <Table.Th>
            <Skeleton height={20} width={100} />
          </Table.Th>
          <Table.Th>
            <Skeleton height={20} width={100} />
          </Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {Array.from({ length: 10 }).map((_, index) => (
          <Table.Tr key={index}>
            <Table.Td>
              <Skeleton height={20} width={150} />
            </Table.Td>
            <Table.Td>
              <Skeleton height={20} width={100} />
            </Table.Td>
            <Table.Td>
              <Skeleton height={20} width={80} />
            </Table.Td>
            <Table.Td>
              <Skeleton height={20} width={60} />
            </Table.Td>
            <Table.Td>
              <Skeleton height={20} width={100} />
            </Table.Td>
            <Table.Td>
              <Skeleton height={20} width={120} />
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
}
